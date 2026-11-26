"""Import public-domain author text from RVB. Requires beautifulsoup4 and curl."""
import concurrent.futures
import json
import re
import subprocess
from pathlib import Path
from urllib.parse import urljoin

from bs4 import BeautifulSoup, Comment

BASE = 'https://rvb.ru/dostoevski/'
EDITIONS = {
    'white-nights': '01text/vol2/13.htm',
    'crime': '01text/vol5/27.htm',
    'idiot': '01text/vol6/28.htm',
    'demons': '01text/vol7/29.htm',
    'karamazov': 'tocvol9.htm',
    'poor-folk': '01text/vol1/01.htm',
    'double': '01text/vol1/02.htm',
    'underground': '01text/vol4/24.htm',
    'gambler': '01text/vol4/26.htm',
    'humiliated': '01text/vol4/21.htm',
    'dead-house': '01text/vol3/19.htm',
    'adolescent': 'tocvol8.htm',
    'dream': '01text/vol14/01journal_77/264.htm',
    'gentle': '01text/vol13/212.htm',
    'mujik': '01text/vol13/140.htm',
    'christ-boy': '01text/vol13/132.htm',
    'tree': '01text/vol12/01journal_73/106.htm',
    'netochka': '01text/vol2/14.htm',
    'stepanchikovo': '01text/vol3/18.htm',
    'eternal': '01text/vol8/32.htm',
    'winter': '01text/vol4/23.htm',
    'nasty': '01text/vol4/22.htm',
}
OUTPUT = Path(__file__).resolve().parents[1] / 'content' / 'editions'

def load(url):
    body = subprocess.check_output(['curl', '-fsSL', '--retry', '2', '--max-time', '25', url])
    return BeautifulSoup(body.decode('windows-1251'), 'html.parser')

def label(element):
    return re.sub(r'\s+', ' ', element.get_text()).strip()

def text_nodes(siblings):
    for node in siblings:
        if getattr(node, 'get', None) and 'chapter' in node.get('class', []):
            yield node
            yield from text_nodes(node.children)
        else:
            yield node

def extract(path, source, title):
    url = urljoin(source, path)
    document = load(url)
    start = document.find(string=lambda item: isinstance(item, Comment) and 'Content goes here' in item)
    if not start:
        raise ValueError(f'No text marker at {url}')
    groups = []
    heading = title
    paragraphs = []
    for node in text_nodes(start.next_siblings):
        if isinstance(node, Comment) and ('нижней навигации' in node or 'Content ends here' in node):
            break
        name = getattr(node, 'name', None)
        if name in {'h2', 'h3', 'h4'} or (getattr(node, 'get', None) and 'chapter' in node.get('class', [])):
            if paragraphs:
                groups.append((heading, paragraphs))
                paragraphs = []
            heading = label(node) or title if name != 'div' else title
        elif name in {'p', 'blockquote'}:
            for br in node.find_all('br'):
                br.replace_with(' ')
            for note in node.select('sup'):
                note.decompose()
            value = label(node)
            if not value:
                continue
            is_continuation = 'text-continuation' in node.get('class', [])
            if is_continuation and paragraphs:
                paragraphs[-1]['text'] += ' ' + value
            elif node.get('id') or is_continuation or name == 'blockquote' or not node.get('class'):
                paragraphs.append({'id': node.get('id', f'fragment-{len(paragraphs)+1}'), 'text': value})
        elif getattr(node, 'get', None) and 'flex-epigraph-text' in node.get('class', []):
            paragraphs.append({'id': 'epigraph', 'text': node.get_text(' ', strip=True)})
        elif getattr(node, 'get', None) and 'flex-epigraph-author' in node.get('class', []):
            paragraphs.append({'id': 'epigraph-author', 'text': node.get_text(' ', strip=True)})
    if paragraphs:
        groups.append((heading, paragraphs))
    return [{'title': title if len(groups) == 1 and title != "Текст произведения" else subheading, 'source': url, 'paragraphs': body}
            for subheading, body in groups]

def edition(key, relative):
    url = urljoin(BASE, relative)
    document = load(url)
    prefix = {'karamazov':'35', 'adolescent':'33'}.get(key)
    links = {}
    for item in document.select('a[href]'):
        href = item['href']
        if prefix:
            if not re.search(fr'/vol\d+/{prefix}(?:_\d+)?-\d+\.htm$', href):
                continue
            links[href] = label(item)
        elif re.match(r'^[\d]+-\d+\.htm$', href):
            links[href] = label(item)
    if key == 'crime':
        links = {f'27-{i:02}.htm': 'Текст произведения' for i in range(1, 42)}
    if key == 'gentle':
        links = {f'{i}.htm': 'Текст произведения' for i in range(212, 223)}
    if key == 'karamazov':
        second = urljoin(BASE, 'tocvol10.htm')
        for item in load(second).select('a[href]'):
            if re.search(r'vol10/01br_karamazov/35_\d+-\d+\.htm$', item['href']):
                links[urljoin(second, item['href'])] = label(item)
    if not links:
        links[url] = 'Текст произведения'
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        chapters = [chapter for group in pool.map(lambda pair: extract(pair[0], url, pair[1]), links.items())
                    for chapter in group]
    count = sum(len(chapter['paragraphs']) for chapter in chapters)
    if not count:
        print(f'No paragraphs: {url}', flush=True)
        return
    (OUTPUT / f'{key}.json').write_text(json.dumps(chapters, ensure_ascii=False), encoding='utf-8')
    print(key, len(chapters), count, flush=True)

if __name__ == '__main__':
    OUTPUT.mkdir(exist_ok=True)
    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
        list(pool.map(lambda pair: edition(*pair), EDITIONS.items()))
