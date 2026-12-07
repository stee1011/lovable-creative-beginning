#!/usr/bin/env python
"""Django's command-line utility for administrative tasks."""
import os
import sys
from pathlib import Path


def main():
    backend_dir = Path(__file__).resolve().parent
    os.chdir(backend_dir)
    if str(backend_dir) not in sys.path:
        sys.path.insert(0, str(backend_dir))
    os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
    try:
        from django.core.management import execute_from_command_line
    except ImportError as exc:
        raise ImportError(
            "Couldn't import Django. Activate the backend virtualenv first "
            "(backend\\.venv\\Scripts\\activate on Windows, or "
            "source backend/.venv/bin/activate on macOS/Linux), then run this file."
        ) from exc
    execute_from_command_line(sys.argv)


if __name__ == "__main__":
    main()
