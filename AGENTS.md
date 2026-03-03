# AGENTS.md

## Cursor Cloud specific instructions

### Project overview

Zhihu-Spider is a multi-threaded Python web scraper for crawling user profile data from zhihu.com, plus Jupyter-based data analysis notebooks. See `README.md` for full details.

### Running the spider

```
python spider/run.py
```

The spider requires proxy credentials in `spider/proxy.py` (`proxyUser` / `proxyPass`) and network access to zhihu.com (China-based). Without these, HTTP requests will hang or fail. This is expected behavior in environments without proxy access.

### Lint

```
python3 -m flake8 spider/ analysis/datawash.py --max-line-length=120
```

All existing warnings (W605 escape sequences, E722 bare excepts, etc.) are pre-existing in the original codebase.

### Analysis notebooks

Jupyter notebooks are in `analysis/`. They require scraped data in `datafile/` and additional libraries: `matplotlib`, `numpy`, `Pillow`, `wordcloud`, `jieba`. `analysis/heat.ipynb` additionally requires a Baidu Maps API key.

### Known gotchas

- The requirements filename is `requirments.txt` (typo — missing 'e'). Do not rename it.
- The pinned versions in `requirments.txt` (`requests==2.17.3`, `beautifulsoup4==4.6.0`) are incompatible with Python 3.12+. The update script installs latest compatible versions instead.
- `datafile.py` has a double-path-join bug in `loadusercrawled` and `loaduseruncrawled` (line 97 / line 141) where `os.path.join(self.FILEPATH, filename)` is applied twice. This is a pre-existing issue.
- `spider/run.py` uses `os.system('cls')` which only works on Windows. On Linux it has no effect (harmless).
- When running `spider/run.py`, the working directory must be the repository root (`/workspace`), not `spider/`, because `DataFile` computes paths relative to `os.path.dirname(sys.path[0])`.
