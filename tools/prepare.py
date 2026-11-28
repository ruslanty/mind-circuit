#!/usr/bin/env python3
"""Prepare a balanced Quick, Draw! sample for Classifier. Python 3, standard library only."""
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.parse import quote
import ast, base64, json, random, re, struct, sys, time

ROOT = Path(__file__).resolve().parent.parent
CATEGORIES = ['flower','cat','house','car','tree','bicycle','umbrella','fish','apple','star']
TRAIN, TEST = 350, 30
BYTES = 28 * 28
BASE = 'https://storage.googleapis.com/quickdraw_dataset/full/numpy_bitmap/'


def fetch_range(url, start, end):
    """Read exactly one range; never silently download the full multi-MB data file."""
    for attempt in range(3):
        try:
            with urlopen(Request(url, headers={'Range': f'bytes={start}-{end}', 'Accept-Encoding':'identity', 'User-Agent':'Mind-Circuit-Dataset-Builder/1.0'}), timeout=30) as response:
                if response.status != 206:
                    raise RuntimeError('Server did not honour HTTP Range')
                match = re.fullmatch(r'bytes (\d+)-(\d+)/(\d+)', response.headers.get('Content-Range',''))
                if not match or int(match[1]) != start or int(match[2]) != end:
                    raise RuntimeError('Unexpected Content-Range')
                data = response.read(end - start + 1)
                if len(data) != end - start + 1:
                    raise RuntimeError('Incomplete range')
                return data, int(match[3])
        except Exception:
            if attempt == 2:
                raise
            time.sleep(attempt+1)


def parse_header(prefix):
    if prefix[:6] != b'\x93NUMPY':
        raise RuntimeError('Not an NPY file')
    version = prefix[6]
    if version == 1:
        offset, length = 10, struct.unpack_from('<H', prefix, 8)[0]
    elif version in (2, 3):
        offset, length = 12, struct.unpack_from('<I', prefix, 8)[0]
    else:
        raise RuntimeError('Unsupported NPY version')
    if offset + length > len(prefix):
        raise RuntimeError('Unexpectedly large NPY header')
    hdr = ast.literal_eval(prefix[offset:offset+length].decode('latin1').strip())
    shape = hdr['shape']
    if hdr['descr'] not in ('|u1','<u1') or hdr['fortran_order'] or len(shape)!=2 or shape[1]!=784:
        raise RuntimeError(f'Unexpected Quick, Draw! array: {hdr}')
    return offset+length, shape[0]


def valid(sample):
    pixels = [(i%28,i//28) for i,x in enumerate(sample) if x>35]
    return len(pixels)>=8 and max(max(x for x,y in pixels)-min(x for x,y in pixels),max(y for x,y in pixels)-min(y for x,y in pixels))>=4


def pack(samples):
    lut = bytes(min(15, (i+8)//17) for i in range(256))
    raw = bytearray()
    for sample in samples:
        v = sample.translate(lut)
        raw.extend((v[i]<<4)|v[i+1] for i in range(0,BYTES,2))
    return base64.b64encode(raw).decode('ascii')


def get_class(name):
    url = BASE + quote(name) + '.npy'
    rng = random.Random('ai-playground-quickdraw-v2:'+name)
    # Optionally use an existing full numpy file from the local folder (no numpy dependency).
    local = ROOT / (name+'.npy')
    if local.exists():
        with local.open('rb') as stream:
            prefix = stream.read(4096)
        total = local.stat().st_size
    else:
        prefix, total = fetch_range(url, 0, 4095)
    offset, n = parse_header(prefix)
    if total < offset+n*BYTES or n < 2400:
        raise RuntimeError('Truncated or too small array')
    # Sample disjoint windows spread across the array. Split on individual source records.
    candidates = []
    for part in range(4):
        lo, hi = part*n//4, (part+1)*n//4
        start = rng.randrange(lo,hi-150+1)
        first, last = offset+start*BYTES, offset+(start+150)*BYTES-1
        if local.exists():
            with local.open('rb') as stream:
                stream.seek(first); data = stream.read(last-first+1)
        else:
            data, _ = fetch_range(url,first,last)
        candidates.extend((start+i, data[i*BYTES:(i+1)*BYTES]) for i in range(150))
    rng.shuffle(candidates)
    # Avoid byte-identical examples leaking between train/test.
    unique = set(); chosen = []
    for i, sample in candidates:
        if len(sample)!=BYTES or sample in unique or not valid(sample):
            continue
        unique.add(sample); chosen.append((i,sample))
        if len(chosen)==TRAIN+TEST:break
    if len(chosen)!=TRAIN+TEST:
        raise RuntimeError(f'Not enough usable samples: {name}')
    return {'name':name,'train':pack([b for i,b in chosen[:TRAIN]]),'test':pack([b for i,b in chosen[TRAIN:]]),'trainIds':[i for i,b in chosen[:TRAIN]],'testIds':[i for i,b in chosen[TRAIN:]]}


def validate(dataset):
    if dataset.get('source') != 'Google Quick, Draw! Dataset' or dataset.get('license') != 'CC BY 4.0' or dataset.get('trainCount') != TRAIN or dataset.get('testCount') != TEST:
        raise RuntimeError('Unexpected dataset metadata')
    classes = dataset['classes']
    if [c['name'] for c in classes] != CATEGORIES:
        raise RuntimeError('Unexpected classes or order')
    for c in classes:
        for key, n in [('train', TRAIN), ('test', TEST)]:
            if len(base64.b64decode(c[key], validate=True)) != n * 392 or len(set(c[key+'Ids'])) != n:
                raise RuntimeError('Unexpected class sample count')
        if set(c['trainIds']) & set(c['testIds']):
            raise RuntimeError('Train/test overlap')

def main():
    dataset={'source':'Google Quick, Draw! Dataset','license':'CC BY 4.0','trainCount':TRAIN,'testCount':TEST,'classes':[]}
    for i,name in enumerate(CATEGORIES,1):
        print(f'[{i}/{len(CATEGORIES)}] {name}',flush=True)
        dataset['classes'].append(get_class(name))
    validate(dataset)
    path=ROOT/'classifier'/'data.js'
    tmp=path.with_suffix('.tmp');tmp.write_text('window.QUICKDRAW_DATA = '+json.dumps(dataset,ensure_ascii=True,separators=(',',':'))+';\n',encoding='utf-8');tmp.replace(path)
    print(f'OK: {path} ({path.stat().st_size:,} bytes). {TRAIN*len(CATEGORIES)} train + {TEST*len(CATEGORIES)} held-out drawings.')

if __name__=='__main__':
    try: main()
    except Exception as exc:
        print(f'Build failed: {exc}',file=sys.stderr);sys.exit(1)
