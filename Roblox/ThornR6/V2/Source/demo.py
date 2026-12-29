"""Forward the reference build to the shared animated R6 pipeline."""
import runpy, sys
from pathlib import Path
src = Path(__file__).resolve().parents[3] / 'VisitorsR6' / 'Source' / 'demo.py'
sys.argv = [str(src), 'Thorn']
runpy.run_path(str(src), run_name='__main__')
