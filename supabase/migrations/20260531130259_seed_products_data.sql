/*
  # Seed Products Data

  Inserts sample products across all categories with realistic Kyrgyz Som prices.
  All products reference existing categories and brands seeded previously.
*/

DO $$
DECLARE
  cat_keyboards uuid;
  cat_mice uuid;
  cat_monitors uuid;
  cat_headphones uuid;
  cat_webcams uuid;
  cat_speakers uuid;
  cat_mousepads uuid;
  cat_accessories uuid;

  brand_logitech uuid;
  brand_razer uuid;
  brand_steelseries uuid;
  brand_hyperx uuid;
  brand_corsair uuid;
  brand_asus uuid;
  brand_samsung uuid;
  brand_acer uuid;
  brand_benq uuid;
  brand_trust uuid;
  brand_a4tech uuid;
  brand_defender uuid;
BEGIN
  SELECT id INTO cat_keyboards FROM categories WHERE slug = 'keyboards';
  SELECT id INTO cat_mice FROM categories WHERE slug = 'mice';
  SELECT id INTO cat_monitors FROM categories WHERE slug = 'monitors';
  SELECT id INTO cat_headphones FROM categories WHERE slug = 'headphones';
  SELECT id INTO cat_webcams FROM categories WHERE slug = 'webcams';
  SELECT id INTO cat_speakers FROM categories WHERE slug = 'speakers';
  SELECT id INTO cat_mousepads FROM categories WHERE slug = 'mousepads';
  SELECT id INTO cat_accessories FROM categories WHERE slug = 'accessories';

  SELECT id INTO brand_logitech FROM brands WHERE slug = 'logitech';
  SELECT id INTO brand_razer FROM brands WHERE slug = 'razer';
  SELECT id INTO brand_steelseries FROM brands WHERE slug = 'steelseries';
  SELECT id INTO brand_hyperx FROM brands WHERE slug = 'hyperx';
  SELECT id INTO brand_corsair FROM brands WHERE slug = 'corsair';
  SELECT id INTO brand_asus FROM brands WHERE slug = 'asus-rog';
  SELECT id INTO brand_samsung FROM brands WHERE slug = 'samsung';
  SELECT id INTO brand_acer FROM brands WHERE slug = 'acer';
  SELECT id INTO brand_benq FROM brands WHERE slug = 'benq';
  SELECT id INTO brand_trust FROM brands WHERE slug = 'trust';
  SELECT id INTO brand_a4tech FROM brands WHERE slug = 'a4tech';
  SELECT id INTO brand_defender FROM brands WHERE slug = 'defender';

  -- KEYBOARDS
  INSERT INTO products (name, slug, description, price, original_price, category_id, brand_id, stock, images, specs, featured, rating, reviews_count) VALUES
  (
    'Razer BlackWidow V3',
    'razer-blackwidow-v3',
    'Механическая игровая клавиатура с переключателями Razer Green. Полноразмерный форм-фактор с RGB-подсветкой Chroma.',
    8500, 9800, cat_keyboards, brand_razer, 15,
    ARRAY['https://images.pexels.com/photos/1772123/pexels-photo-1772123.jpeg?auto=compress&cs=tinysrgb&w=800'],
    '{"switch": "Razer Green", "layout": "Full-size", "backlight": "RGB Chroma", "connection": "USB", "warranty": "2 года"}',
    true, 4.7, 128
  ),
  (
    'Logitech G Pro X',
    'logitech-g-pro-x',
    'Профессиональная турнирная клавиатура со сменными переключателями. Компактный tenkeyless дизайн.',
    7200, 8500, cat_keyboards, brand_logitech, 20,
    ARRAY['https://images.pexels.com/photos/2115256/pexels-photo-2115256.jpeg?auto=compress&cs=tinysrgb&w=800'],
    '{"switch": "GX Blue (сменные)", "layout": "TKL", "backlight": "RGB", "connection": "USB", "warranty": "2 года"}',
    true, 4.8, 96
  ),
  (
    'HyperX Alloy FPS Pro',
    'hyperx-alloy-fps-pro',
    'Компактная механическая клавиатура для FPS-игр с Cherry MX переключателями.',
    5500, null, cat_keyboards, brand_hyperx, 30,
    ARRAY['https://images.pexels.com/photos/1194713/pexels-photo-1194713.jpeg?auto=compress&cs=tinysrgb&w=800'],
    '{"switch": "Cherry MX Red", "layout": "TKL", "backlight": "Красная LED", "connection": "USB", "warranty": "2 года"}',
    false, 4.5, 74
  ),
  (
    'Corsair K70 RGB MK.2',
    'corsair-k70-rgb-mk2',
    'Флагманская игровая клавиатура с Cherry MX переключателями и авиационным алюминиевым корпусом.',
    9800, 11500, cat_keyboards, brand_corsair, 10,
    ARRAY['https://images.pexels.com/photos/3987066/pexels-photo-3987066.jpeg?auto=compress&cs=tinysrgb&w=800'],
    '{"switch": "Cherry MX Speed", "layout": "Full-size", "backlight": "RGB", "connection": "USB", "material": "Алюминий"}',
    true, 4.9, 203
  ),
  (
    'A4Tech Bloody B120N',
    'a4tech-bloody-b120n',
    'Бюджетная механическая клавиатура с LK переключателями оптического типа.',
    2800, null, cat_keyboards, brand_a4tech, 50,
    ARRAY['https://images.pexels.com/photos/1779487/pexels-photo-1779487.jpeg?auto=compress&cs=tinysrgb&w=800'],
    '{"switch": "LK Optical Blue", "layout": "Full-size", "backlight": "RGB", "connection": "USB"}',
    false, 4.2, 45
  ),

  -- MICE
  (
    'Logitech G502 HERO',
    'logitech-g502-hero',
    'Высокоточная игровая мышь с сенсором HERO 25K и настраиваемыми грузиками.',
    4500, 5200, cat_mice, brand_logitech, 25,
    ARRAY['https://images.pexels.com/photos/2115257/pexels-photo-2115257.jpeg?auto=compress&cs=tinysrgb&w=800'],
    '{"sensor": "HERO 25K", "dpi": "100-25600", "buttons": "11", "weight": "121г", "connection": "USB"}',
    true, 4.9, 312
  ),
  (
    'Razer DeathAdder V2',
    'razer-deathadder-v2',
    'Эргономичная игровая мышь с сенсором Focus+ 20K. Идеальна для длительных игровых сессий.',
    4200, null, cat_mice, brand_razer, 18,
    ARRAY['https://images.pexels.com/photos/5082579/pexels-photo-5082579.jpeg?auto=compress&cs=tinysrgb&w=800'],
    '{"sensor": "Focus+ 20K", "dpi": "100-20000", "buttons": "8", "weight": "82г", "connection": "USB"}',
    true, 4.8, 287
  ),
  (
    'SteelSeries Rival 3',
    'steelseries-rival-3',
    'Лёгкая игровая мышь с оптическим сенсором TrueMove Core. Отличный выбор для начинающих.',
    2200, 2800, cat_mice, brand_steelseries, 35,
    ARRAY['https://images.pexels.com/photos/4792728/pexels-photo-4792728.jpeg?auto=compress&cs=tinysrgb&w=800'],
    '{"sensor": "TrueMove Core", "dpi": "200-8500", "buttons": "6", "weight": "77г", "connection": "USB"}',
    false, 4.4, 156
  ),
  (
    'Logitech MX Master 3',
    'logitech-mx-master-3',
    'Профессиональная беспроводная мышь для работы с MagSpeed прокруткой.',
    6800, 7500, cat_mice, brand_logitech, 20,
    ARRAY['https://images.pexels.com/photos/3944405/pexels-photo-3944405.jpeg?auto=compress&cs=tinysrgb&w=800'],
    '{"sensor": "Darkfield", "dpi": "200-4000", "battery": "70 дней", "connection": "Bluetooth/USB", "weight": "141г"}',
    true, 4.9, 445
  ),
  (
    'Defender Warhead GM-1750',
    'defender-warhead-gm-1750',
    'Доступная игровая мышь с 7 кнопками и RGB-подсветкой.',
    1200, null, cat_mice, brand_defender, 60,
    ARRAY['https://images.pexels.com/photos/1038916/pexels-photo-1038916.jpeg?auto=compress&cs=tinysrgb&w=800'],
    '{"dpi": "800-3200", "buttons": "7", "backlight": "RGB", "connection": "USB"}',
    false, 4.0, 89
  ),

  -- MONITORS
  (
    'Samsung Odyssey G5 27"',
    'samsung-odyssey-g5-27',
    '27" изогнутый игровой монитор 1440p, 165Hz с технологией VA.',
    32000, 38000, cat_monitors, brand_samsung, 8,
    ARRAY['https://images.pexels.com/photos/1714208/pexels-photo-1714208.jpeg?auto=compress&cs=tinysrgb&w=800'],
    '{"size": "27\"", "resolution": "2560x1440", "refresh": "165Hz", "panel": "VA", "response": "1ms", "hdr": "HDR10"}',
    true, 4.7, 198
  ),
  (
    'ASUS ROG Swift PG279QM',
    'asus-rog-swift-pg279qm',
    '27" IPS монитор 1440p, 240Hz. Профессиональный игровой монитор для соревнований.',
    58000, 65000, cat_monitors, brand_asus, 5,
    ARRAY['https://images.pexels.com/photos/3568520/pexels-photo-3568520.jpeg?auto=compress&cs=tinysrgb&w=800'],
    '{"size": "27\"", "resolution": "2560x1440", "refresh": "240Hz", "panel": "IPS", "response": "1ms", "g-sync": "G-Sync Compatible"}',
    true, 4.9, 87
  ),
  (
    'Acer Nitro VG240Y',
    'acer-nitro-vg240y',
    '24" Full HD игровой монитор 144Hz для бюджетных сборок.',
    18500, 21000, cat_monitors, brand_acer, 12,
    ARRAY['https://images.pexels.com/photos/777001/pexels-photo-777001.jpeg?auto=compress&cs=tinysrgb&w=800'],
    '{"size": "24\"", "resolution": "1920x1080", "refresh": "144Hz", "panel": "IPS", "response": "1ms", "freesync": "AMD FreeSync"}',
    false, 4.5, 134
  ),
  (
    'BenQ MOBIUZ EX2710',
    'benq-mobiuz-ex2710',
    '27" IPS монитор с HDRi и встроенными динамиками для иммерсивного гейминга.',
    28000, null, cat_monitors, brand_benq, 7,
    ARRAY['https://images.pexels.com/photos/4158/apple-iphone-smartphone-desk.jpg?auto=compress&cs=tinysrgb&w=800'],
    '{"size": "27\"", "resolution": "1920x1080", "refresh": "144Hz", "panel": "IPS", "response": "1ms", "hdr": "HDRi"}',
    false, 4.6, 72
  ),

  -- HEADPHONES
  (
    'HyperX Cloud II',
    'hyperx-cloud-ii',
    'Виртуальный 7.1 звук, алюминиевый корпус. Один из лучших игровых наушников в своём классе.',
    7800, 9000, cat_headphones, brand_hyperx, 22,
    ARRAY['https://images.pexels.com/photos/3394650/pexels-photo-3394650.jpeg?auto=compress&cs=tinysrgb&w=800'],
    '{"drivers": "53мм", "frequency": "15-25000 Гц", "impedance": "60 Ом", "connection": "USB/3.5мм", "surround": "7.1 Virtual"}',
    true, 4.7, 520
  ),
  (
    'Razer BlackShark V2',
    'razer-blackshark-v2',
    'Турнирные наушники с гиперкардиоидным микрофоном THX Spatial Audio.',
    8200, null, cat_headphones, brand_razer, 15,
    ARRAY['https://images.pexels.com/photos/2990637/pexels-photo-2990637.jpeg?auto=compress&cs=tinysrgb&w=800'],
    '{"drivers": "50мм TriForce Titanium", "frequency": "12-28000 Гц", "connection": "3.5мм", "thx": "THX Spatial Audio"}',
    true, 4.8, 267
  ),
  (
    'Logitech G435',
    'logitech-g435',
    'Лёгкие беспроводные игровые наушники с Bluetooth и LIGHTSPEED. Вес всего 165г.',
    5500, 6200, cat_headphones, brand_logitech, 18,
    ARRAY['https://images.pexels.com/photos/1649771/pexels-photo-1649771.jpeg?auto=compress&cs=tinysrgb&w=800'],
    '{"drivers": "40мм", "battery": "18 часов", "connection": "Bluetooth/LIGHTSPEED", "weight": "165г"}',
    false, 4.5, 143
  ),
  (
    'Trust GXT 430 Ironn',
    'trust-gxt-430-ironn',
    'Бюджетные игровые наушники с LED-подсветкой и съёмным микрофоном.',
    1800, null, cat_headphones, brand_trust, 40,
    ARRAY['https://images.pexels.com/photos/1613751/pexels-photo-1613751.jpeg?auto=compress&cs=tinysrgb&w=800'],
    '{"drivers": "50мм", "connection": "USB/3.5мм", "backlight": "LED", "microphone": "Съёмный"}',
    false, 4.1, 78
  ),

  -- WEBCAMS
  (
    'Logitech StreamCam',
    'logitech-streamcam',
    'Full HD 1080p/60fps веб-камера для стриминга с автофокусом ИИ.',
    9500, 11000, cat_webcams, brand_logitech, 12,
    ARRAY['https://images.pexels.com/photos/4226140/pexels-photo-4226140.jpeg?auto=compress&cs=tinysrgb&w=800'],
    '{"resolution": "1080p", "fps": "60", "connection": "USB-C", "autofocus": "ИИ автофокус", "fov": "78°"}',
    true, 4.7, 156
  ),
  (
    'Razer Kiyo',
    'razer-kiyo',
    'Веб-камера с встроенной кольцевой подсветкой для стриминга в любых условиях освещения.',
    8800, null, cat_webcams, brand_razer, 9,
    ARRAY['https://images.pexels.com/photos/4226122/pexels-photo-4226122.jpeg?auto=compress&cs=tinysrgb&w=800'],
    '{"resolution": "1080p", "fps": "30", "connection": "USB", "light": "Кольцевая подсветка", "fov": "81.6°"}',
    false, 4.5, 98
  ),
  (
    'Trust Tyro',
    'trust-tyro',
    'Простая и надёжная веб-камера 720p для видеозвонков и домашнего использования.',
    1500, null, cat_webcams, brand_trust, 55,
    ARRAY['https://images.pexels.com/photos/4226139/pexels-photo-4226139.jpeg?auto=compress&cs=tinysrgb&w=800'],
    '{"resolution": "720p", "fps": "30", "connection": "USB", "microphone": "Встроенный"}',
    false, 4.0, 45
  ),

  -- SPEAKERS
  (
    'Logitech G560',
    'logitech-g560',
    'Игровые колонки с LIGHTSYNC RGB и DTS:X Ultra пространственным звуком.',
    12000, 14500, cat_speakers, brand_logitech, 8,
    ARRAY['https://images.pexels.com/photos/1667088/pexels-photo-1667088.jpeg?auto=compress&cs=tinysrgb&w=800'],
    '{"power": "240Вт пиковая", "connection": "USB/3.5мм/Bluetooth", "dts": "DTS:X Ultra", "backlight": "RGB"}',
    true, 4.6, 89
  ),
  (
    'Razer Leviathan',
    'razer-leviathan',
    'Звуковая панель с Dolby surround 5.1 и беспроводным сабвуфером.',
    15000, null, cat_speakers, brand_razer, 6,
    ARRAY['https://images.pexels.com/photos/4090902/pexels-photo-4090902.jpeg?auto=compress&cs=tinysrgb&w=800'],
    '{"power": "120Вт", "dolby": "Dolby 5.1", "connection": "Bluetooth/3.5мм/Optical", "subwoofer": "Беспроводной"}',
    false, 4.4, 67
  ),
  (
    'Trust Arys 2.0',
    'trust-arys-2',
    'Компактные стерео колонки для компьютера с чистым звуком.',
    2200, null, cat_speakers, brand_trust, 30,
    ARRAY['https://images.pexels.com/photos/1763075/pexels-photo-1763075.jpeg?auto=compress&cs=tinysrgb&w=800'],
    '{"power": "12Вт RMS", "connection": "3.5мм", "controls": "Регулятор громкости"}',
    false, 4.2, 34
  ),

  -- MOUSEPADS
  (
    'SteelSeries QcK Heavy XXL',
    'steelseries-qck-heavy-xxl',
    'Большой игровой коврик 900x300мм с толстой тканевой поверхностью для точного скольжения.',
    2800, 3200, cat_mousepads, brand_steelseries, 40,
    ARRAY['https://images.pexels.com/photos/4219883/pexels-photo-4219883.jpeg?auto=compress&cs=tinysrgb&w=800'],
    '{"size": "900x300мм", "thickness": "6мм", "surface": "Ткань", "base": "Резина"}',
    true, 4.8, 234
  ),
  (
    'Razer Goliathus Extended Chroma',
    'razer-goliathus-extended-chroma',
    'Расширенный игровой коврик с RGB-подсветкой по периметру.',
    4500, 5200, cat_mousepads, brand_razer, 15,
    ARRAY['https://images.pexels.com/photos/5982882/pexels-photo-5982882.jpeg?auto=compress&cs=tinysrgb&w=800'],
    '{"size": "920x294мм", "backlight": "RGB Chroma", "surface": "Ткань скоростная", "connection": "USB"}',
    false, 4.6, 123
  ),
  (
    'Corsair MM300 Anti-Fray',
    'corsair-mm300-anti-fray',
    'Большой коврик из прочной ткани с обработанными краями против распушения.',
    2200, null, cat_mousepads, brand_corsair, 25,
    ARRAY['https://images.pexels.com/photos/7915437/pexels-photo-7915437.jpeg?auto=compress&cs=tinysrgb&w=800'],
    '{"size": "900x300мм", "thickness": "3мм", "surface": "Ткань контроль", "edges": "Anti-fray"}',
    false, 4.5, 89
  ),

  -- ACCESSORIES
  (
    'Logitech G Hub USB Hub',
    'logitech-usb-hub',
    '7-портовый USB 3.0 хаб с отдельными переключателями для каждого порта.',
    3200, null, cat_accessories, brand_logitech, 20,
    ARRAY['https://images.pexels.com/photos/4792711/pexels-photo-4792711.jpeg?auto=compress&cs=tinysrgb&w=800'],
    '{"ports": "7x USB 3.0", "power": "Внешний БП", "switches": "Индивидуальные"}',
    false, 4.4, 56
  ),
  (
    'Razer Mouse Bungee V3 Chroma',
    'razer-mouse-bungee-v3-chroma',
    'Подставка-кабелеукладчик для мыши с RGB-подсветкой Chroma.',
    2800, null, cat_accessories, brand_razer, 18,
    ARRAY['https://images.pexels.com/photos/1438081/pexels-photo-1438081.jpeg?auto=compress&cs=tinysrgb&w=800'],
    '{"backlight": "RGB Chroma", "cable": "до 4мм диаметра", "base": "Утяжелённое основание"}',
    false, 4.3, 45
  ),
  (
    'HyperX Wrist Rest Keyboard',
    'hyperx-wrist-rest-keyboard',
    'Подставка для запястий к клавиатуре из Memory Foam.',
    1800, null, cat_accessories, brand_hyperx, 35,
    ARRAY['https://images.pexels.com/photos/4219884/pexels-photo-4219884.jpeg?auto=compress&cs=tinysrgb&w=800'],
    '{"material": "Memory Foam", "size": "435x100мм", "surface": "Нескользящий"}',
    false, 4.6, 112
  )
  ON CONFLICT (slug) DO NOTHING;

END $$;
