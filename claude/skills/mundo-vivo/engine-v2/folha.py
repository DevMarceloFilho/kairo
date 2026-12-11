from PIL import Image, ImageDraw
import glob, sys, os
d, cols, W = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); H = W * 9 // 16
fs = sorted(glob.glob(d + '/t*.jpg'))
S = Image.new('RGB', ((W + 6) * cols, (H + 6) * ((len(fs) + cols - 1) // cols)), (235, 235, 240))
for i, f in enumerate(fs):
    im = Image.open(f).resize((W, H), Image.LANCZOS); dr = ImageDraw.Draw(im); dr.rectangle([0, 0, 52, 15], fill=(0, 0, 0)); dr.text((4, 2), os.path.basename(f)[1:7], fill=(255, 220, 90))
    S.paste(im, ((i % cols) * (W + 6), (i // cols) * (H + 6)))
S.save(d + '/folha.jpg', quality=92)
