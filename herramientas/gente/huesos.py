"""Los 28 huesos que se conservan del esqueleto de Rocketbox y el paso a los ejes del juego (y arriba, mirando a +z, izquierda en +x)."""
import numpy as np
H = ['Pelvis', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head']
for s in 'LR': H += [s + ' ' + b for b in ('Clavicle', 'UpperArm', 'Forearm', 'Hand', 'Finger2', 'Finger21')]
for s in 'LR': H += [s + ' ' + b for b in ('Thigh', 'Calf', 'Foot', 'Toe0')]
H += ['MJaw', 'Parpado']
PADRE = [-1, 0, 1, 2, 3, 4, 3, 6, 7, 8, 9, 10, 3, 12, 13, 14, 15, 16, 0, 18, 19, 20, 0, 22, 23, 24, 5, 5]
I = {b: i for i, b in enumerate(H)}
C = np.array([[1., 0, 0], [0, 0, 1], [0, -1, 0]])
def corto(n): return n.replace('Bip01 ', '')
def destino(b):
    b = corto(b)
    if b in I: return I[b]
    s, r = b[:2], b[2:]
    if r.startswith('Finger'):
        if r.startswith('Finger0'): return I[s + 'Hand']
        return I[s + ('Finger2' if len(r) == 7 else 'Finger21')]
    if r.startswith('Toe'): return I[s + 'Toe0']
    if b in ('MBottomLip', 'MTongue', 'LMouthBottom', 'RMouthBottom'): return I['MJaw']
    if 'BlinkTop' in b: return I['Parpado']
    if b in ('Bip01', 'Footsteps'): return 0
    return I['Head']
def quat(R):
    U, _, Vt = np.linalg.svd(R); R = U @ Vt; K = np.array([[R[0, 0] - R[1, 1] - R[2, 2], 0, 0, 0], [R[0, 1] + R[1, 0], R[1, 1] - R[0, 0] - R[2, 2], 0, 0], [R[0, 2] + R[2, 0], R[1, 2] + R[2, 1], R[2, 2] - R[0, 0] - R[1, 1], 0], [R[2, 1] - R[1, 2], R[0, 2] - R[2, 0], R[1, 0] - R[0, 1], R[0, 0] + R[1, 1] + R[2, 2]]]) / 3
    w, V = np.linalg.eigh(K); return V[:, np.argmax(w)]
