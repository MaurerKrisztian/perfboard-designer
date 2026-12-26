# The guitar riff the Audio processing scene plays, made from nothing (plucked strings, Karplus-Strong), so
# nobody else holds rights to it:  python3 riff.py riff.wav  (needs numpy)
import numpy as np, wave, sys
SR=44100; rng=np.random.default_rng(7); BPM=102; S=60/BPM/4
N=int(4.9*SR); out=np.zeros(N)
hz=lambda m:440*2**((m-69)/12)
def pluck(t,m,d,v=1,damp=.4965,mute=False):
    f=hz(m); P=SR/f; n=int(P); fr=P-n; L=int((d+.05)*SR)
    x=rng.uniform(-1,1,n); 
    for _ in range(2): x=.5*(x+np.roll(x,1))      # a soft pick
    pk=int(n*.18); x=x-np.roll(x,pk)               # picked near the bridge
    y=np.zeros(L+n+2); y[:n]=x; g=damp if not mute else .485
    buf=y
    for i in range(n+1,L): buf[i]=g*2*((1-fr)*.5*(buf[i-n]+buf[i-n-1])+fr*.5*(buf[i-n-1]+buf[i-n-2])) if i>=n+2 else x[i%n]*.5
    y=y[:L]; e=np.minimum(1,np.arange(L)/40)*np.minimum(1,(L-np.arange(L))/(.03*SR)); y=y*e*v
    i=int(t*SR); k=min(L,N-i); out[i:i+k]+=y[:k]
A2,C3,D3,E3,G3,A3=45,48,50,52,55,57
def power(t,m,d,v=.8):
    for j,k in enumerate((0,7,12)): pluck(t+.006*j,m+k,d,v*(1,.8,.6)[j])
seq=[(0,'p',A2,3),(3,'m',A2,1),(4,'m',A2,1),(5,'p',C3,2),(7,'m',A2,1),(8,'p',D3,3),(11,'m',A2,1),(12,'n',G3,1),(13,'n',E3,1),(14,'n',D3,1),(15,'n',C3,1),
     (16,'p',A2,3),(19,'m',A2,1),(20,'m',A2,1),(21,'p',C3,2),(23,'m',A2,1),(24,'p',D3,2),(26,'p',C3,2),(28,'p',A2,4)]
for s,k,m,d in seq:
    if k=='p': power(s*S,m,d*S*(1.6 if s==28 else .98))
    elif k=='m': pluck(s*S,m,d*S*.8,.75,mute=True)
    else: pluck(s*S,m,d*S*.95,.9)
# The neck pickup with the tone rolled off: a clean sound this round is one the clipper changes for all to hear.
F=np.fft.rfft(out,2*N); f=np.fft.rfftfreq(2*N,1/SR); out=np.fft.irfft(F/np.sqrt(1+(f/950)**4)/np.sqrt(1+(60/np.maximum(f,1))**4))[:N]
out*=np.minimum(1,(N-np.arange(N))/(.25*SR)); out/=np.abs(out).max()/.9
w=wave.open(sys.argv[1],'wb'); w.setparams((1,2,SR,0,'NONE','')); w.writeframes((out*32767).astype('<i2').tobytes()); w.close()
