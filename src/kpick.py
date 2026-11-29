# Copia a src/kenney/ los dibujos y sonidos de Kenney (CC0) que usan los juegos, achicados.
# Fuente: clon del repo github.com/ETdoFresh/kenney.nl (pasar la carpeta como argumento).
# Los PNG que quedan en src/kenney/ son los que entran en la página (assets.py); este script solo hace falta para agregar más.
import sys, os, subprocess
from PIL import Image
SRC = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'kenney')
A = 'kenney_animalpackredux/PNG/Round/'; SG = 'shooting-gallery-pack/PNG/'; F = 'foodKit_v1.2/Side/'; J = 'jumperpack_kenney/PNG/'
BG = 'background-elements-redux/Backgrounds/'; R = 'kenney_racingpack_updated/PNG/'; PZ = 'puzzle-pack-ii/PNG/'
IMG = {}
for a in ['bear', 'chick', 'cow', 'dog', 'frog', 'monkey', 'panda', 'pig', 'rabbit', 'penguin', 'owl', 'hippo']: IMG['an_' + a] = (A + a + '.png', 96)
for k in ['bg_wood', 'curtain_straight', 'curtain_top', 'curtain', 'water1', 'water2', 'grass1', 'grass2', 'tree_oak', 'tree_pine', 'cloud1', 'cloud2']: IMG['sg_' + k] = (SG + 'Stall/' + k + '.png', 160)
for k in ['duck_yellow', 'duck_brown', 'duck_white', 'duck_target_yellow', 'duck_target_brown', 'duck_target_white', 'target_red1', 'target_colored', 'target_white', 'stick_wood', 'shot_brown_large', 'shot_grey_large', 'rifle']: IMG['sg_' + k] = (SG + 'Objects/' + k + '.png', 110)
for k in ['apple', 'banana', 'orange', 'pear', 'strawberry', 'cherries', 'pineapple', 'grapes', 'lemon', 'watermelon', 'coconut', 'bowl', 'burger', 'cheese', 'meatPatty', 'tomatoSlice', 'eggCooked', 'cabbage', 'bread', 'pancakes', 'plate', 'can', 'sodaCan', 'canSmall']: IMG['fd_' + k] = (F + k + '.png', 110)
for k in ['Players/bunny1_stand', 'Players/bunny1_jump', 'Players/bunny1_hurt', 'Players/bunny2_stand', 'Players/bunny2_jump', 'Environment/ground_grass', 'Environment/ground_grass_broken', 'Environment/ground_wood', 'Environment/ground_snow', 'Items/spring', 'Items/spring_out', 'Items/carrot', 'Items/gold_1', 'Items/jetpack', 'Enemies/cloud', 'Enemies/spikeBall1', 'Enemies/wingMan1', 'Enemies/wingMan3', 'Enemies/flyMan_fly', 'Enemies/sun1', 'Background/bg_layer1', 'Background/bg_layer2', 'Background/bg_layer3', 'Background/bg_layer4']: IMG['jp_' + k.split('/')[1]] = (J + k + '.png', 720 if 'bg_' in k else 120)
for k in ['backgroundColorGrass', 'backgroundColorForest', 'backgroundColorFall', 'backgroundColorDesert', 'backgroundForest']: IMG['bg_' + k[10:].lower()] = (BG + k + '.png', 1024)
for k in ['car_red_1', 'car_blue_2', 'car_green_3', 'car_yellow_4', 'car_black_5', 'car_blue_5', 'car_yellow_1']: IMG['rc_' + k] = (R + 'Cars/' + k + '.png', 80)
for k in ['cone_straight', 'barrel_red', 'oil', 'tree_large', 'tree_small', 'rock2', 'tires_red']: IMG['rc_' + k] = (R + 'Objects/' + k + '.png', 90)
IMG['rc_road'] = (R + 'Tiles/Asphalt road/road_asphalt01.png', 128); IMG['rc_grass'] = (R + 'Tiles/Grass/land_grass04.png', 128)
for k in ['paddle_01', 'paddle_05', 'paddle_09']: IMG['pz_' + k] = (PZ + 'Paddles/' + k + '.png', 140)
IMG['pz_ball'] = (PZ + 'Balls/Blue/ballBlue_04.png', 48)
for col in ['red', 'yellow', 'green', 'blue']:
    C = col.capitalize()
    IMG['pz_t' + col] = (PZ + 'Tiles %s/tile%s_02.png' % (col, C), 90)
PR = 'platformer-pack-redux-360-assets/PNG/'; FS = 'kenney_fishpack/PNG/Default size/'; SP = 'kenney_sportspack/PNG/'
for k in ['walk1', 'walk2', 'jump', 'hit', 'stand', 'swim1', 'swim2', 'climb1', 'climb2', 'front']: IMG['pr_alien_' + k] = (PR + 'Players/Variable sizes/Green/alienGreen_' + k + '.png', 100)
for k in ['slimeGreen', 'slimeGreen_move', 'snail', 'snail_move', 'sawHalf', 'sawHalf_move', 'mouse', 'mouse_move', 'bee', 'bee_move', 'ladybug', 'ladybug_move', 'frog', 'frog_move', 'fly', 'fly_move']: IMG['pr_' + k] = (PR + 'Enemies/' + k + '.png', 90)
for k in ['coinGold', 'gemRed', 'gemGreen', 'star', 'keyYellow', 'flagRed1', 'flagBlue1', 'flagGreen1', 'flagYellow1']: IMG['pr_' + k] = (PR + 'Items/' + k + '.png', 70)
for k in ['grass', 'grassMid', 'grassCenter', 'grassHalf_mid']: IMG['pr_' + k] = (PR + 'Ground/Grass/' + k + '.png', 96)
for k in ['bush', 'cactus', 'rock', 'fence', 'spikes', 'boxCrate', 'mushroomRed', 'plantPurple', 'water', 'waterTop_high', 'lava', 'lavaTop_high', 'bomb', 'chain', 'weight', 'brickBrown', 'brickGrey', 'sign']: IMG['pr_' + k] = (PR + 'Tiles/' + k + '.png', 90)
for k in ['colored_grass', 'colored_land', 'colored_desert', 'colored_shroom', 'blue_land']: IMG['pr_bg_' + k] = (PR + 'Backgrounds/' + k + '.png', 1024)
for n, k in [('072', 'fishgreen'), ('076', 'fishblue'), ('078', 'fishred'), ('080', 'fishorange'), ('074', 'fishpink'), ('100', 'puffer'), ('101', 'puffer2'), ('102', 'eel'), ('103', 'eel2'), ('028', 'weed1'), ('031', 'weed2'), ('010', 'weed3'), ('064', 'coral'), ('082', 'rock'), ('085', 'rock2'), ('001', 'sand'), ('036', 'dirt'), ('122', 'bubble'), ('123', 'bubble2'), ('089', 'water'), ('090', 'bones')]: IMG['fs_' + k] = (FS + 'fishTile_' + n + '.png', 110)
for k in ['ball_soccer1', 'ball_basket1', 'ball_tennis1', 'ball_bowling1', 'ball_volley1', 'ball_generic1']: IMG['sp_' + k] = (SP + 'Equipment/' + k + '.png', 64)
for k in ['chicken', 'duck', 'pig', 'cow']: IMG['an_' + k] = (A + k + '.png', 96)
SS = 'spaceshooter/PNG/'; PH = 'physicspack/PNG/'
for k in ['enemyRed1', 'enemyGreen2', 'enemyBlack3', 'enemyBlue4', 'enemyRed5', 'enemyGreen1']: IMG['ss2_' + k] = (SS + 'Enemies/' + k + '.png', 90)
for k in ['laserRed01', 'laserGreen11', 'laserRed08']: IMG['ss2_' + k] = (SS + 'Lasers/' + k + '.png', 60)
for k in ['Enemies/flyMan_fly', 'Enemies/flyMan_still_fly', 'Enemies/flyMan_jump', 'Environment/spike_top', 'Environment/spike_bottom', 'Environment/spikes_top', 'Environment/spikes_bottom', 'Environment/ground_stone', 'Environment/ground_cake', 'Environment/ground_snow']: IMG['jp_' + k.split('/')[1]] = (J + k + '.png', 140)
for n, k in [('014', 'wood_beam'), ('012', 'wood_plank'), ('017', 'wood_box'), ('019', 'wood_post')]: IMG['ph_' + k] = (PH + 'Wood elements/elementWood' + n + '.png', 160)
for n, k in [('012', 'stone_beam'), ('013', 'stone_plank'), ('018', 'stone_box')]: IMG['ph_' + k] = (PH + 'Stone elements/elementStone' + n + '.png', 160)
for n, k in [('013', 'glass_beam'), ('014', 'glass_plank')]: IMG['ph_' + k] = (PH + 'Glass elements/elementGlass' + n + '.png', 160)
for k in ['alienGreen_round', 'alienPink_round', 'alienYellow_round', 'alienBlue_square']: IMG['ph_' + k] = (PH + 'Aliens/' + k + '.png', 90)
for k in ['cookingKnife', 'lollypop', 'candyBar', 'cupcake', 'donutSprinkles', 'iceCream', 'cake']: IMG['fd_' + k] = (F + k + '.png', 120)
IMG['rc_lights'] = (R + 'Objects/lights.png', 90)
for k in ['car_green_1', 'car_black_1']: IMG['rc_' + k] = (R + 'Cars/' + k + '.png', 80)
for k in ['snake', 'giraffe', 'elephant', 'parrot', 'zebra', 'gorilla', 'crocodile', 'walrus']: IMG['an_' + k] = (A + k + '.png', 96)
# lista extra (una línea por dibujo: clave|ruta dentro del clon|tamaño máximo)
_EX = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'kpick_extra.txt')
if os.path.exists(_EX):
    for ln in open(_EX, encoding='utf-8'):
        ln = ln.strip()
        if ln and not ln.startswith('#'):
            k2, p2, m2 = ln.split('|'); IMG[k2] = (p2, int(m2))
SND = {'pop': 'kenney_impactsounds/Audio/impactGeneric_light_002.ogg', 'punch': 'kenney_impactsounds/Audio/impactPunch_medium_001.ogg',
       'wood': 'kenney_impactsounds/Audio/impactWood_light_002.ogg', 'glass': 'kenney_impactsounds/Audio/impactGlass_medium_001.ogg',
       'metal': 'kenney_impactsounds/Audio/impactMetal_light_001.ogg', 'soft': 'kenney_impactsounds/Audio/impactSoft_medium_001.ogg',
       'plate': 'kenney_impactsounds/Audio/impactPlate_light_002.ogg', 'tin': 'kenney_impactsounds/Audio/impactTin_medium_001.ogg',
       'bell': 'kenney_impactsounds/Audio/impactBell_heavy_001.ogg', 'click': 'kenney_interfacesounds/Audio/click_002.ogg',
       'select': 'kenney_interfacesounds/Audio/select_003.ogg', 'drop': 'kenney_interfacesounds/Audio/drop_002.ogg',
       'pluck': 'kenney_interfacesounds/Audio/pluck_001.ogg', 'error': 'kenney_interfacesounds/Audio/error_004.ogg',
       'confirm': 'kenney_interfacesounds/Audio/confirmation_002.ogg', 'bong': 'kenney_interfacesounds/Audio/bong_001.ogg',
       'swish': 'kenney_interfacesounds/Audio/scratch_002.ogg', 'grass': 'kenney_impactsounds/Audio/footstep_grass_001.ogg'}
only = sys.argv[2].split(',') if len(sys.argv) > 2 else None
for k, (p, mx) in IMG.items():
    if only and not any(k.startswith(o) for o in only): continue
    src = os.path.join(SRC, p)
    if not os.path.exists(src): print('falta', p); continue
    im = Image.open(src).convert('RGBA'); im.thumbnail((mx, mx), Image.LANCZOS)
    q = im.quantize(colors=128, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
    q.save(os.path.join(OUT, k + '.png'), optimize=True)
for k, p in SND.items():
    if only and not any(('s_' + k).startswith(o) for o in only): continue
    src = os.path.join(SRC, p)
    if not os.path.exists(src): print('falta', p); continue
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-ac', '1', '-ar', '22050', '-b:a', '48k', os.path.join(OUT, 's_' + k + '.mp3')], check=True)
print('listo')
