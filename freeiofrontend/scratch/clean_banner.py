import os
from PIL import Image, ImageDraw, ImageFilter

ref_path = r'c:\Users\ADMIN\Desktop\Arjun\Freelance Pivot\FreeLancer-Pivot\freeiofrontend\public\images\background\product-plans-banner-ref.jpg'
bg_path = r'c:\Users\ADMIN\Desktop\Arjun\Freelance Pivot\FreeLancer-Pivot\freeiofrontend\public\images\background\product-plans-banner-bg.jpg'
out_path = r'c:\Users\ADMIN\Desktop\Arjun\Freelance Pivot\FreeLancer-Pivot\freeiofrontend\public\images\background\product-plans-banner-clean-bg.jpg'

ref_img = Image.open(ref_path).convert('RGB')
bg_img = Image.open(bg_path).convert('RGB')

w, h = ref_img.size # 1024, 418
print(f"Ref size: {w}x{h}")

# Start from ref_img as base
clean = ref_img.copy()

# 1. Clean the Left Content Area (erase '10,000 Subscribers!' and subtitle text)
# In ref_img, the left background is white with light grey lines/gold accent.
# We sample clean white/light grey pixels from nearby non-text areas.
draw = ImageDraw.Draw(clean)

# Box covering '10,000 Subscribers!' and subtitle: x from 30 to 410, y from 110 to 290
# We can sample the clean background color (#f8fafc / #fdfdfd)
# Fill white text area with the clean white/light grey background gradient
for y in range(112, 285):
    for x in range(30, 410):
        # Pick background color from clean area to the right or above
        ref_pix = ref_img.getpixel((x, y))
        r, g, b = ref_pix
        # If it's blue text (high B, low R) or gold text (high R&G, low B) or dark text (low R,G,B)
        # replace with clean white/grey background color
        is_blue_text = (b > r + 30 and b > g + 10 and r < 100)
        is_gold_text = (r > 180 and g > 130 and b < 120 and y > 160 and y < 240)
        is_dark_text = (r < 80 and g < 80 and b < 80 and y > 240)
        
        if is_blue_text or is_gold_text or is_dark_text:
            # Replace with surrounding white background color
            clean.putpixel((x, y), (252, 253, 255))

# 2. Clean the Shield Interior
# Inside shield (x from 440 to 610, y from 60 to 200), fill with deep rich navy #071739
for y in range(58, 205):
    for x in range(440, 610):
        r, g, b = ref_img.getpixel((x, y))
        # If inside shield (dark navy background with white/gold text)
        if r < 100 and g < 120 and b < 180:
            clean.putpixel((x, y), (7, 23, 57)) # #071739 deep navy

# 3. Clean Gold Ribbon across shield (y from 215 to 255, x from 410 to 640)
# Replace navy text with gold ribbon color #e5b038
for y in range(216, 256):
    for x in range(415, 635):
        r, g, b = ref_img.getpixel((x, y))
        # If it's dark text on gold ribbon
        if r < 80 and g < 80 and b < 80:
            clean.putpixel((x, y), (232, 178, 56)) # #e8b238 gold

# 4. Clean Bottom Icons Text Area (y from 315 to 350, x from 75 to 500)
# Fill text beside circle icons with clean light blue-white background
for y in range(315, 352):
    for x in range(70, 500):
        # Skip icon circles themselves (blue rings around x=35..65, 140..170, 250..280, 360..390)
        in_circle_1 = (x - 50)**2 + (y - 333)**2 < 324
        in_circle_2 = (x - 160)**2 + (y - 333)**2 < 324
        in_circle_3 = (x - 275)**2 + (y - 333)**2 < 324
        in_circle_4 = (x - 390)**2 + (y - 333)**2 < 324
        
        if not (in_circle_1 or in_circle_2 or in_circle_3 or in_circle_4):
            r, g, b = ref_img.getpixel((x, y))
            # If text pixel
            if r < 100 and g < 100 and b < 100:
                clean.putpixel((x, y), (245, 248, 252))

# 5. Clean Bottom Navy Bar Text (y from 360 to 415)
# Erase text on navy bar (x from 50 to 450 for left text, 480 to 680 for center text, 700 to 980 for button text)
for y in range(360, 415):
    # Left text area
    for x in range(80, 450):
        r, g, b = ref_img.getpixel((x, y))
        if r > 180 or g > 180 or b > 180: # white/gold text
            clean.putpixel((x, y), (8, 26, 62)) # #081a3e navy
            
    # Center text area
    for x in range(500, 650):
        r, g, b = ref_img.getpixel((x, y))
        if r > 150 or g > 150 or b > 150:
            clean.putpixel((x, y), (8, 26, 62))
            
    # Gold button text area (x from 710 to 980)
    for x in range(710, 980):
        r, g, b = ref_img.getpixel((x, y))
        if r < 60 and g < 60 and b < 60: # dark text inside gold button
            clean.putpixel((x, y), (232, 178, 56)) # gold gradient fill

# Save cleaned background image
clean.save(out_path, quality=95)
print("Saved clean background image to:", out_path)
