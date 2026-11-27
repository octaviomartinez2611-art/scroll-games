import re,glob,sys
s=open('swipe-arcade.html').read()
i=s.find('function Game(');body=s[i:s.find('function G(name')]
gl=set()
for m in re.finditer(r'\b(?:g|cur|game|gm)\.(\w+)',s): gl.add(m.group(1))
eng=set(re.findall(r'this\.(\w+)\s*=',body))|set(re.findall(r'Game\.prototype\.(\w+)\s*=',s))|set(re.findall(r'\bthis\.(\w+)\s*=',body))
eng|={'win','juice','ctl'}
files=sys.argv[1:] or sorted(glob.glob('fg*.js'))
bad=0
for f in files:
  t=open(f).read()
  for m in sorted(set(re.findall(r'this\.(\w+)\s*=(?!=)',t))&eng):
    print(f,'propiedad del motor:',m);bad+=1
  OVR={'init','step','draw','act','drag','release','press'}
  for m in sorted((set(re.findall(r'^\s{4}(\w+): function',t,re.M))-OVR)&eng):
    print(f,'método del motor:',m);bad+=1
print('motor:',len(eng),'nombres; choques:',bad)
