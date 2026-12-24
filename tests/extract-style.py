import re, os
html = open(os.path.join(os.path.dirname(__file__), '..', 'index.html'), encoding='utf-8').read()
styles = re.findall(r'<style[^>]*>(.*?)</style>', html, re.S)
open(os.path.join(os.path.dirname(__file__), 'app-style.css'), 'w').write('\n'.join(styles))
print('wrote tests/app-style.css', sum(len(s) for s in styles), 'bytes')
