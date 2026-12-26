import sys, unittest
from pathlib import Path
import pandas as pd
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "data"))
from fetch import clean, gaps

T0 = 1_700_000_000 // 3600 * 3600
row = lambda h: [T0 + h * 3600, 9, 12, 10, 11, 5]
END = pd.Timestamp(T0, unit="s") + pd.Timedelta(hours=10, minutes=30)


class Fetch(unittest.TestCase):
    def test_sorted_unique_and_open_bar_dropped(self):
        df = clean([row(h) for h in (10, 9, 9, 8)], END)     # bar 10 is still open at 10:30
        self.assertEqual(len(df), 2)
        self.assertTrue(df.index.is_monotonic_increasing)
        self.assertEqual(list(df.iloc[0]), [10, 12, 9, 11, 5])

    def test_every_missing_hour_is_listed(self):
        g = gaps(clean([row(h) for h in (0, 1, 4, 5, 7)], END))
        self.assertEqual(list(g.hours), [2, 1])
        self.assertEqual(g.first_missing[0], pd.Timestamp(T0 + 2 * 3600, unit="s"))
        self.assertEqual(g.last_missing[0], pd.Timestamp(T0 + 3 * 3600, unit="s"))

    def test_halted_hours_count_as_missing(self):
        halted = [T0 + 3600, 11, 11, 11, 11, 0]
        g = gaps(clean([row(0), halted, row(2)], END))
        self.assertEqual(list(g.hours), [1])

    def test_impossible_bar_stops_everything(self):
        with self.assertRaises(ValueError):
            clean([[T0, 9, 8, 10, 11, 5]], END)


if __name__ == "__main__":
    unittest.main()
