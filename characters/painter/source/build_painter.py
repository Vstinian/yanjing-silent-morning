"""Stable entry point: always rebuild the approved-proportion remake, never the old blockout."""
import runpy
from pathlib import Path
runpy.run_path(str(Path(__file__).with_name('build_painter_v2.py')),run_name='__main__')
