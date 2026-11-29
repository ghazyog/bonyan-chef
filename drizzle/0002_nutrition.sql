-- Project the previous catalog into the nutrition module without inventing numbers for custom dishes.
CREATE TABLE nutrition_meals (
  id TEXT PRIMARY KEY, data TEXT NOT NULL, state TEXT NOT NULL, revision INTEGER NOT NULL
);
INSERT INTO nutrition_meals (id,data,state,revision)
SELECT id, json_object('id',id,'ar',json_extract(data,'$.ar'),'name',json_extract(data,'$.name'),
  'description',json_extract(data,'$.description'),'visual',json_extract(data,'$.visual'),
  'note','','items',json('[]'),'state',state,'revision',revision), state, revision FROM recipes_catalog;
UPDATE nutrition_meals SET data=json_set(data,'$.imageKey',(SELECT json_extract(r.data,'$.cover') FROM recipes_catalog r WHERE r.id=nutrition_meals.id))
WHERE id IN (SELECT id FROM recipes_catalog WHERE json_extract(data,'$.cover') GLOB 'img_*');

-- Initial serving models. Preserve owner revisions, publication state and custom recipes.
INSERT INTO nutrition_meals VALUES ('koshari','{"id":"koshari","ar":"كشري مصري","name":"Koshary Masry","description":"أرز ومكرونة وعدس مع حمص وصلصة طماطم وبصل محمّر.","visual":"koshari","note":"يشمل الزيت المستخدم في تحمير البصل.","items":[{"food":"rice","grams":85},{"food":"pasta","grams":65},{"food":"lentil","grams":60},{"food":"chickpea","grams":32},{"food":"tomato","grams":42},{"food":"onion","grams":13},{"food":"oil","grams":7},{"food":"garlic","grams":2},{"food":"cumin","grams":0.5},{"food":"salt","grams":0.5}],"state":"published","revision":1}','published',1)
ON CONFLICT(id) DO UPDATE SET data=json_patch(json_set(excluded.data,'$.state',nutrition_meals.state),
  json_object('imageKey',json_extract(nutrition_meals.data,'$.imageKey')))
WHERE nutrition_meals.revision=1 AND json_extract(nutrition_meals.data,'$.ar')='كشري'
  AND json_extract(nutrition_meals.data,'$.description')='أرز وعدس ومكرونة وصلصة، مع حمص مطبوخ وبصل مقلي جاهز اختياري. يشمل الوقت تجهيز الأرز والعدس.';
INSERT INTO nutrition_meals VALUES ('ful','{"id":"ful","ar":"فول مدمس","name":"Foul Medames","description":"فول بالليمون وزيت الزيتون، مع طماطم وبصل وبقدونس.","visual":"ful","note":"الحصة للفول وإضافاته. يُسجّل الخبز منفصلًا.","items":[{"food":"fava","grams":150},{"food":"fresh-tomato","grams":28},{"food":"fresh-onion","grams":10},{"food":"oil","grams":6},{"food":"lemon","grams":10},{"food":"parsley","grams":3},{"food":"cumin","grams":0.6},{"food":"salt","grams":0.4}],"state":"published","revision":1}','published',1)
ON CONFLICT(id) DO UPDATE SET data=json_patch(json_set(excluded.data,'$.state',nutrition_meals.state),
  json_object('imageKey',json_extract(nutrition_meals.data,'$.imageKey')))
WHERE nutrition_meals.revision=1 AND json_extract(nutrition_meals.data,'$.ar')='فول مدمس'
  AND json_extract(nutrition_meals.data,'$.description')='نسخة سريعة بالفول المطبوخ مسبقًا، مع الليمون والكمون. الفول الجاف ليس بديلًا مباشرًا.';
INSERT INTO nutrition_meals VALUES ('lentil-soup','{"id":"lentil-soup","ar":"شوربة عدس","name":"Shorbet Ads","description":"عدس وجزر بلمسة كمون، مع مكعبات خبز محمّص وعصرة ليمون.","visual":"lentil-soup","note":"استُخدم العدس المسلوق مرجعًا للعدس الأحمر المطهو.","items":[{"food":"lentil","grams":95},{"food":"water","grams":130},{"food":"carrot","grams":25},{"food":"onion","grams":15},{"food":"pita","grams":14},{"food":"lemon","grams":6},{"food":"oil","grams":4},{"food":"cumin","grams":0.6},{"food":"salt","grams":0.4}],"state":"published","revision":1}','published',1)
ON CONFLICT(id) DO UPDATE SET data=json_patch(json_set(excluded.data,'$.state',nutrition_meals.state),
  json_object('imageKey',json_extract(nutrition_meals.data,'$.imageKey')))
WHERE nutrition_meals.revision=1 AND json_extract(nutrition_meals.data,'$.ar')='شوربة عدس'
  AND json_extract(nutrition_meals.data,'$.description')='نسخة نباتية بالعدس الأصفر والجزر والطماطم، تُهرس بعد أن تلين المكونات.';
INSERT INTO nutrition_meals VALUES ('molokhia','{"id":"molokhia","ar":"ملوخية بالأرز والدجاج","name":"Molokhia with Rice","description":"ملوخية بالثوم مع أرز بالشعرية وقطع صدر دجاج.","visual":"molokhia","note":"يدخل الدجاج والمرق والأرز في وزن الحصة.","items":[{"food":"jute","grams":70},{"food":"broth","grams":75},{"food":"rice","grams":95},{"food":"pasta","grams":12},{"food":"breast","grams":65},{"food":"garlic","grams":3},{"food":"oil","grams":5},{"food":"salt","grams":0.4},{"food":"cilantro","grams":1.6}],"state":"published","revision":1}','published',1)
ON CONFLICT(id) DO UPDATE SET data=json_patch(json_set(excluded.data,'$.state',nutrition_meals.state),
  json_object('imageKey',json_extract(nutrition_meals.data,'$.imageKey')))
WHERE nutrition_meals.revision=1 AND json_extract(nutrition_meals.data,'$.ar')='ملوخية بالأرز'
  AND json_extract(nutrition_meals.data,'$.description')='ملوخية مفرومة مجمدة بمرق خضار نباتي جاهز، مع أرز أبيض. نوع المرق جزء من هذه النسخة.';
INSERT INTO nutrition_meals VALUES ('potato-tray','{"id":"potato-tray","ar":"صينية دجاج بالبطاطس","name":"Chicken & Potato Tray","description":"فخذ دجاج محمّر فوق شرائح بطاطس وطماطم وبصل وفلفل.","visual":"potato-tray","note":"وزن الدجاج يشمل الجلد ويستبعد العظم.","items":[{"food":"thigh","grams":115},{"food":"potato","grams":130},{"food":"tomato","grams":38},{"food":"onion","grams":23},{"food":"pepper","grams":15},{"food":"oil","grams":6},{"food":"garlic","grams":2},{"food":"salt","grams":0.5},{"food":"cumin","grams":0.5}],"state":"published","revision":1}','published',1)
ON CONFLICT(id) DO UPDATE SET data=json_patch(json_set(excluded.data,'$.state',nutrition_meals.state),
  json_object('imageKey',json_extract(nutrition_meals.data,'$.imageKey')))
WHERE nutrition_meals.revision=1 AND json_extract(nutrition_meals.data,'$.ar')='صينية بطاطس'
  AND json_extract(nutrition_meals.data,'$.description')='نسخة خضار بالبطاطس والطماطم والبصل ومرق الخضار. تُخبز حتى تلين الشرائح.';
INSERT INTO nutrition_meals VALUES ('taameya','{"id":"taameya","ar":"طعمية مصرية","name":"Taameya","description":"طعمية بالفول والخضرة، مغطاة بالسمسم.","visual":"taameya","note":"التقدير لثلاث قطع. يشمل 9 غ من زيت القلي الممتص وماء النقع المحتفظ به.","items":[{"food":"dry-fava","grams":45},{"food":"water","grams":34},{"food":"onion","grams":10},{"food":"cilantro","grams":7},{"food":"parsley","grams":6},{"food":"oil","grams":9},{"food":"sesame","grams":5},{"food":"garlic","grams":3},{"food":"cumin","grams":0.6},{"food":"salt","grams":0.4}],"state":"published","revision":1}','published',1)
ON CONFLICT(id) DO UPDATE SET data=json_patch(json_set(excluded.data,'$.state',nutrition_meals.state),
  json_object('imageKey',json_extract(nutrition_meals.data,'$.imageKey')))
WHERE nutrition_meals.revision=1 AND json_extract(nutrition_meals.data,'$.ar')='طعمية'
  AND json_extract(nutrition_meals.data,'$.description')='بالفول المدشوش الجاف والأعشاب. الوقت يشمل نقعًا 8 ساعات؛ لا تستخدم فولًا مطبوخًا.';
INSERT INTO nutrition_meals VALUES ('vermicelli-rice','{"id":"vermicelli-rice","ar":"أرز بالشعرية","name":"Rice with Vermicelli","description":"أرز أبيض مع شعرية محمّرة في زيت الزيتون.","visual":"vermicelli-rice","note":"الوزن للأرز والشعرية بعد الطهي.","items":[{"food":"rice","grams":137},{"food":"pasta","grams":27},{"food":"oil","grams":5.5},{"food":"salt","grams":0.5}],"state":"published","revision":1}','published',1)
ON CONFLICT(id) DO UPDATE SET data=json_patch(json_set(excluded.data,'$.state',nutrition_meals.state),
  json_object('imageKey',json_extract(nutrition_meals.data,'$.imageKey')))
WHERE nutrition_meals.revision=1 AND json_extract(nutrition_meals.data,'$.ar')='أرز بالشعرية'
  AND json_extract(nutrition_meals.data,'$.description')='طبق جانبي من الأرز والشعرية المحمّرة في الزيت، وليس وجبة متكاملة بمفرده.';
INSERT INTO nutrition_meals VALUES ('shakshuka','{"id":"shakshuka","ar":"شكشوكة","name":"Shakshuka","description":"بيض في صلصة طماطم وفلفل وبصل مع بقدونس طازج.","visual":"shakshuka","note":"الحصة تتضمن ما يعادل بيضتين. يمكن وزن الجزء المأكول لتعديل الكمية.","items":[{"food":"egg","grams":100},{"food":"tomato","grams":115},{"food":"pepper","grams":26},{"food":"onion","grams":20},{"food":"oil","grams":5},{"food":"parsley","grams":2},{"food":"garlic","grams":1},{"food":"cumin","grams":0.6},{"food":"salt","grams":0.4}],"state":"published","revision":1}','published',1)
ON CONFLICT(id) DO UPDATE SET data=json_patch(json_set(excluded.data,'$.state',nutrition_meals.state),
  json_object('imageKey',json_extract(nutrition_meals.data,'$.imageKey')))
WHERE nutrition_meals.revision=1 AND json_extract(nutrition_meals.data,'$.ar')='شكشوكة'
  AND json_extract(nutrition_meals.data,'$.description')='بيض في صلصة الطماطم والفلفل. نسخة منزلية خفيفة بالكمون، مع بقدونس اختياري.';
UPDATE settings SET name='تغذية بنيان',tagline='وجباتك وأهدافك الغذائية اليومية' WHERE id=1 AND name='بنيان شيف';
