import re,glob,sys
s=open('swipe-arcade.html').read()
i=s.find('function Game(');body=s[i:s.find('function G(name')]
gl=set()
for m in re.finditer(r'\b(?:g|cur|game|gm)\.(\w+)',s): gl.add(m.group(1))
eng=set(re.findall(r'this\.(\w+)\s*=',body))|set(re.findall(r'Game\.prototype\.(\w+)\s*=',s))|set(re.findall(r'\bthis\.(\w+)\s*=',body))
ok={'x','y','vx','vy','t'}  # nunca colisionan en la práctica? se revisan igual
files=sys.argv[1:] or sorted(glob.glob('fg*.js'))
bad=0
for f in files:
  t=open(f).read()
  for m in sorted(set(re.findall(r'this\.(\w+)\s*=(?!=)',t))&eng):
    print(f,'propiedad del motor:',m);bad+=1
print('motor:',len(eng),'nombres; choques:',bad)
