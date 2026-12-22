/* Enna Samayal — script.js (Version 8: 75 dishes, servings scaler, party food) */
(() => {
  "use strict";

  const form = document.querySelector(".chat-form");
  const input = form?.querySelector("input");
  const content = document.querySelector(".welcome-content");

  if (!form || !input || !content) {
    console.error("Enna Samayal: Check that .chat-form and .welcome-content exist in your HTML.");
    return;
  }

  // Every ingredient the site can recognise, with English, Tamil and Tanglish names.
  const aliases = {
    rice:["rice","raw rice","ponni","sona masoori","basmati","arisi","chawal"],
    tomato:["tomato","tomatoes","thakkali","tamatar"],
    onion:["onion","onions","vengayam","shallot","shallots","small onion","small onions","sambar onion","sambar onions","pyaz","pyaaz"],
    potato:["potato","potatoes","urulai kizhangu","urulaikizhangu","urulai","aloo","alu"],
    carrot:["carrot","carrots","gajar"],
    beans:["green beans","beans"],
    peas:["green peas","peas","pattani","pachai pattani","matar"],
    spinach:["spinach","palak","keerai"],
    egg:["egg","eggs","muttai","anda"],
    chicken:["chicken","kozhi"],
    coconut:["coconut","grated coconut","thengai"],
    lentils:["lentil","lentils","dal","dhal","daal","paruppu"],
    toor_dal:["toor dal","tur dal","toor dhal","thuvaram paruppu","arhar dal","pigeon peas"],
    moong_dal:["moong dal","mung dal","moong dhal","pasi paruppu"],
    urad_dal:["urad dal","urad dhal","ulundu","ulundhu","ulutham paruppu"],
    chana_dal:["chana dal","kadalai paruppu","bengal gram"],
    chickpeas:["chickpea","chickpeas","chana","chole","kondai kadalai"],
    dosa_batter:["dosa batter","idli batter","batter","dosa mix"],
    bread:["bread", "pav", "pav buns", "buns", "bread rolls"],
    lemon:["lemon","lemons","lime","limes","elumichai","nimbu"],
    garlic:["garlic","poondu","lehsun"],
    ginger:["ginger","inji","adrak"],
    capsicum:["capsicum","bell pepper","bell peppers","green pepper"],
    cauliflower:["cauliflower","gobi"],
    aubergine:["aubergine","brinjal","eggplant","baingan","kathirikai","kathirikkai"],
    okra:["okra","lady's finger","ladies finger","vendakkai","bhindi"],
    cucumber:["cucumber", "cucumbers", "kheera", "vellarikai", "vellari"],
    poppy_seeds:["poppy seeds", "poppy seed", "posto", "khus khus", "gasagasalu"],
    fish:["fish","meen"],
    paneer:["paneer"],
    oats:["oats","oatmeal"],
    green_chilli:["green chilli","green chillies","green chili","green chilies","pachai milagai","hari mirch","chilli","chillies","chili","chilies"],
    red_chilli:["dry red chilli","dried red chilli","dry red chillies","dried red chillies","red chilli","red chillies","vara milagai","varamilagai"],
    chilli_powder:["chilli powder","chili powder","red chilli powder","milagai thool","kashmiri chilli powder"],
    coriander:["fresh coriander","coriander leaves","coriander","kothamalli","dhaniya","cilantro"],
    mint:["mint leaves","fresh mint","mint","pudina"],
    curry_leaves:["curry leaves","curry leaf","karuveppilai","kariveppilai"],
    cumin:["cumin seeds","cumin","jeera","seeragam","jeeragam"],
    mustard_seeds:["mustard seeds","mustard","kadugu"],
    coriander_powder:["coriander powder","dhania powder","malli thool"],
    turmeric:["turmeric powder","turmeric","manjal","haldi"],
    garam_masala:["garam masala"],
    oil:["cooking oil","vegetable oil","sunflower oil","coconut oil","gingelly oil","sesame oil","mustard oil","nallennai","oil"],
    salt:["salt","uppu","namak"],
    tamarind:["tamarind","puli"],
    sambar_powder:["sambar powder","sambar podi"],
    rasam_powder:["rasam powder","rasam podi"],
    curd:["curd","yogurt","yoghurt","thayir","dahi"],
    milk:["milk"],
    black_pepper:["black pepper","pepper","milagu","peppercorns"],
    rava:["rava","sooji","semolina","rawa"],
    jaggery:["jaggery","vellam"],
    drumstick:["drumstick","drumsticks","murungakkai"],
    pumpkin:["pumpkin","poosanikai"],
    raw_banana:["raw banana","raw bananas","green banana","plantain","vazhakkai"],
    cabbage:["cabbage"],
    beetroot:["beetroot","beet"],
    asafoetida:["asafoetida","hing","perungayam"],
    fenugreek:["fenugreek","methi","vendhayam"],
    peanuts:["peanut","peanuts","groundnut","groundnuts","verkadalai"],
    poha:["poha","aval","flattened rice"],
    vermicelli:["vermicelli","semiya"],
    gram_flour:["gram flour","besan","kadalai maavu"],
    wheat_flour:["wheat flour","atta","chapati flour"],
    ghee:["ghee","nei"],
    cashews:["cashew","cashews","cashew nuts","mundhiri"],
    rajma:["rajma","rajmah","kidney beans","kidney bean"]
  };

  // If someone types a specific dal, the general "lentils / dal" also counts.
  const implies = {
    toor_dal:["lentils"],
    moong_dal:["lentils"],
    chana_dal:["lentils"]
  };

  // All words, longest first, so "coriander powder" is read before "coriander".
  const phraseList = Object.entries(aliases)
    .flatMap(([key, words]) => words.map(word => ({ key, word })))
    .sort((a, b) => b.word.length - a.word.length);

  // A dish can be suggested when at least one main ingredient matches.
  const dishes = [
    {name:"Tomato Thokku",region:"Tamil Nadu",group:"South India",main:["tomato","onion"],extras:["green_chilli","garlic","oil","salt"],time:"25 minutes",description:"A tangy tomato accompaniment for rice or dosa.",ingredients:["2 tomatoes, chopped","1 small onion, chopped","2 garlic cloves (optional)","1 green chilli (optional)","1½ tbsp oil","Salt to taste"],steps:["Heat oil in a pan over medium heat.","Add onion and cook until softened.","Add garlic and chilli if using.","Add tomatoes and salt; cook until thick.","Taste and serve with rice, dosa or idli."]},
    {name:"Tomato Rice",party:true,region:"South Indian",group:"South India",main:["rice","tomato","onion"],extras:["green_chilli","garlic","ginger","curry_leaves","mustard_seeds","oil","salt"],time:"25 minutes",description:"Tangy South Indian tomato rice.",ingredients:["150 g rice","2 tomatoes, chopped","1 small onion, sliced","1 green chilli (optional)","1 garlic clove (optional)","Mustard seeds and curry leaves (optional)","1 tbsp oil","Salt to taste"],steps:["Cook rice according to its packet and let it cool slightly.","Heat oil; add mustard seeds and curry leaves if available.","Add onion and cook until soft; add garlic and chilli if using.","Add tomatoes and salt; cook into a thick sauce.","Mix in cooked rice and heat through."]},
    {name:"Potato Masala",region:"South Indian",group:"South India",main:["potato","onion"],extras:["green_chilli","ginger","turmeric","mustard_seeds","curry_leaves","oil","salt"],time:"25 minutes",description:"Soft potatoes cooked with onion and spices.",ingredients:["2 potatoes, diced","1 onion, sliced","1 green chilli (optional)","1 tsp ginger (optional)","¼ tsp turmeric","1 tbsp oil","Salt to taste"],steps:["Boil potatoes until tender and drain.","Heat oil in a pan and cook onion until soft.","Add chilli, ginger and turmeric if using.","Add potatoes and salt; gently mix.","Cook for 2–3 minutes and serve."]},
    {name:"Potato Roast",party:true,region:"Tamil Nadu",group:"South India",main:["potato"],extras:["green_chilli","garlic","turmeric","cumin","oil","salt"],time:"30 minutes",description:"A crispy, spiced potato side dish.",ingredients:["3 potatoes, diced","1½ tbsp oil","½ tsp cumin (optional)","2 garlic cloves (optional)","¼ tsp turmeric","Salt and chilli to taste"],steps:["Boil or microwave potatoes until just tender; drain well.","Heat oil and add cumin and garlic if using.","Add potatoes, turmeric and salt.","Cook over medium heat, turning occasionally, until golden.","Adjust seasoning and serve."]},
    {name:"Tomato Rasam",party:true,region:"Tamil Nadu",group:"South India",main:["tomato"],extras:["garlic","ginger","green_chilli","cumin","coriander","salt"],time:"20 minutes",description:"A comforting, tangy South Indian soup.",ingredients:["2 tomatoes, chopped","2 garlic cloves (optional)","½ tsp cumin (optional)","500 ml water","Coriander (optional)","Salt to taste"],steps:["Put tomatoes, garlic, cumin and water in a saucepan.","Bring to a boil and simmer until tomatoes soften.","Lightly mash the tomatoes.","Season with salt and simmer for 2–3 minutes.","Add coriander if available and serve hot."]},
    {name:"Vegetable Rice",region:"Pan-Indian",group:"Across India",main:["rice","carrot","peas","onion"],extras:["green_chilli","ginger","garlic","cumin","oil","salt"],time:"25 minutes",description:"Rice cooked with vegetables and spices.",ingredients:["150 g rice","1 carrot, diced","75 g peas","1 small onion, sliced","1 tbsp oil","Cumin or ginger (optional)","Salt to taste"],steps:["Heat oil in a saucepan and cook onion until softened.","Add carrot, peas and optional spices; stir briefly.","Add rinsed rice, salt and the water recommended for your rice.","Bring to a boil, cover and cook on low until tender.","Rest for 5 minutes, fluff and serve."]},
    {name:"Egg Fried Rice",party:true,region:"Indian-style",group:"Across India",main:["rice","egg","onion"],extras:["garlic","ginger","green_chilli","oil","salt"],time:"15 minutes",description:"A quick meal using cooked rice and eggs.",ingredients:["300 g cooked, chilled rice","2 eggs","1 small onion, chopped","1 garlic clove (optional)","1 tbsp oil","Salt and pepper"],steps:["Use rice cooled promptly and refrigerated; break up clumps.","Scramble eggs in half the oil until fully cooked; set aside.","Cook onion and optional garlic in remaining oil.","Add rice and stir-fry until steaming hot throughout.","Return egg to the pan, season and mix."]},
    {name:"Chicken Tomato Curry",party:true,region:"Indian-style",group:"Across India",main:["chicken","tomato","onion"],extras:["garlic","ginger","green_chilli","coriander","turmeric","garam_masala","salt"],time:"40 minutes",description:"Homestyle chicken curry with tomato gravy.",ingredients:["300 g chicken pieces","2 tomatoes, chopped","1 onion, chopped","2 garlic cloves","1 tsp ginger","½ tsp turmeric","1 tsp garam masala (optional)","150 ml water","Oil and salt"],steps:["Cook onion in a little oil until soft.","Add garlic and ginger and stir briefly.","Add tomatoes, spices and salt; cook until softened.","Add chicken and water; cover and simmer, stirring occasionally.","Cook until chicken reaches 75°C internally and serve."]},
    {name:"Chana Masala",party:true,region:"Punjabi",group:"North India",main:["chickpeas","tomato","onion"],extras:["garlic","ginger","green_chilli","coriander","cumin","garam_masala","salt"],time:"30 minutes",description:"Chickpeas in a spiced tomato sauce.",ingredients:["1 can chickpeas, drained","2 tomatoes, chopped","1 onion, chopped","2 garlic cloves","1 tsp ginger","1 tsp garam masala (optional)","Oil, water and salt"],steps:["Cook onion in oil until soft.","Add garlic and ginger; stir briefly.","Add tomatoes, spices and salt; cook until thick.","Add chickpeas and a splash of water; simmer 12–15 minutes.","Mash a few chickpeas to thicken, then serve."]},
    {name:"Spinach Dal",region:"Pan-Indian",group:"Across India",main:["spinach","lentils","onion"],extras:["garlic","ginger","green_chilli","cumin","turmeric","salt"],time:"30 minutes",description:"Lentils cooked with spinach.",ingredients:["150 g lentils","100–150 g spinach","1 onion, chopped","2 garlic cloves","¼ tsp turmeric","600 ml water","Oil and salt"],steps:["Rinse lentils and simmer with water and turmeric until soft.","Cook onion in a separate pan with a little oil.","Add garlic and optional cumin; stir briefly.","Add spinach and cook until wilted.","Mix into lentils, season and simmer for 3–5 minutes."]},
    {name:"Carrot and Beans Poriyal",region:"Tamil Nadu",group:"South India",main:["carrot","beans"],extras:["coconut","green_chilli","mustard_seeds","curry_leaves","oil","salt"],time:"20 minutes",description:"A colourful South Indian vegetable side.",ingredients:["1 carrot, diced","150 g green beans, chopped","1 tbsp oil","Mustard seeds and curry leaves (optional)","2 tbsp grated coconut (optional)","Salt and a little water"],steps:["Heat oil and add mustard seeds if available.","Add carrot, beans, salt and a splash of water.","Cover and cook 7–10 minutes until tender.","Remove lid and evaporate excess water.","Stir in coconut if using and serve."]},
    {name:"Capsicum Potato Fry",region:"Indian-style",group:"Across India",main:["capsicum","potato"],extras:["green_chilli","garlic","cumin","oil","salt"],time:"25 minutes",description:"Pan-fried capsicum and potato.",ingredients:["2 potatoes, diced","1 capsicum, chopped","1 tbsp oil","½ tsp cumin (optional)","Garlic (optional)","Salt and chilli to taste"],steps:["Boil or microwave potatoes until just tender; drain.","Heat oil and add cumin or garlic if using.","Add potatoes and cook for 5 minutes.","Add capsicum, salt and chilli to taste.","Cook until capsicum is tender but still holds its shape."]},
    {name:"Brinjal Curry",region:"South Indian",group:"South India",main:["aubergine","tomato","onion"],extras:["garlic","green_chilli","coriander","cumin","turmeric","oil","salt"],time:"30 minutes",description:"Brinjal cooked in a savoury tomato gravy.",ingredients:["1 aubergine, diced","2 tomatoes, chopped","1 onion, chopped","2 garlic cloves","¼ tsp turmeric","150 ml water","Oil and salt"],steps:["Cook onion in oil until softened.","Add garlic and stir briefly.","Add tomatoes, turmeric and salt; cook until soft.","Add aubergine and water; cover and simmer 12–15 minutes.","Cook until aubergine is tender and serve."]},
    {name:"Okra Poriyal",region:"Tamil Nadu",group:"South India",main:["okra","onion"],extras:["green_chilli","curry_leaves","mustard_seeds","oil","salt"],time:"20 minutes",description:"A simple South Indian okra stir-fry.",ingredients:["250 g okra, washed, dried and chopped","1 onion, sliced","1 tbsp oil","Mustard seeds and curry leaves (optional)","Salt and chilli to taste"],steps:["Ensure okra is dry before chopping.","Heat oil and add mustard seeds if using.","Add onion and chilli; cook briefly.","Add okra and cook uncovered for 8–12 minutes, stirring occasionally.","Season near the end and serve."]},
    {name:"Paneer Tomato Curry",party:true,region:"North Indian",group:"North India",main:["paneer","tomato","onion"],extras:["garlic","ginger","green_chilli","coriander","garam_masala","salt"],time:"30 minutes",description:"Paneer in a gently spiced tomato gravy.",ingredients:["200 g paneer, cubed","2 tomatoes, chopped","1 onion, chopped","2 garlic cloves","1 tsp ginger","Garam masala (optional)","Oil, water and salt"],steps:["Cook onion in oil until soft.","Add garlic and ginger; stir briefly.","Add tomatoes, seasoning and salt; cook until broken down.","Add a little water and simmer to make a sauce.","Add paneer and simmer gently for 4–5 minutes."]},
    {name:"Coconut Chutney",party:true,region:"South Indian",group:"South India",main:["coconut"],extras:["green_chilli","ginger","salt","mustard_seeds","curry_leaves","oil"],time:"10 minutes",description:"A classic accompaniment for idli and dosa.",ingredients:["100 g grated coconut","1 green chilli (optional)","1 tsp ginger (optional)","Water as needed","Salt","Mustard seeds and curry leaves (optional)"],steps:["Blend coconut, chilli, ginger, salt and water until smooth or textured.","Add water gradually to reach your preferred consistency.","For optional tempering, heat a little oil.","Add mustard seeds and curry leaves; allow seeds to pop.","Pour over chutney and serve fresh."]},
    {name:"Lemon Rice",party:true,region:"South Indian",group:"South India",main:["rice","lemon"],extras:["green_chilli","mustard_seeds","curry_leaves","turmeric","oil","salt"],time:"15 minutes",description:"Zesty rice with South Indian flavours.",ingredients:["300 g cooked rice","Juice of 1 lemon","1 tbsp oil","Mustard seeds and curry leaves (optional)","¼ tsp turmeric","Salt and chilli to taste"],steps:["Cook rice and let it cool slightly.","Heat oil; add mustard seeds and curry leaves if using.","Add chilli and turmeric and stir briefly.","Add rice and salt; mix gently until hot.","Turn off heat, add lemon juice, mix and serve."]},
    {name:"Vegetable Kurma",party:true,region:"Tamil Nadu",group:"South India",main:["carrot","peas","potato","onion"],extras:["coconut","ginger","garlic","green_chilli","mint","coriander","salt"],time:"35 minutes",description:"Mixed vegetables in coconut gravy.",ingredients:["1 carrot, diced","1 potato, diced","75 g peas","1 onion, chopped","50 g grated coconut","1 garlic clove","1 tsp ginger","350 ml water","Oil and salt"],steps:["Blend coconut, garlic, ginger and a little water into a paste.","Cook onion in oil until soft.","Add vegetables and stir for 2 minutes.","Add paste, water and salt.","Cover and simmer until vegetables are tender; adjust thickness and serve."]},
    {name:"Dosa",region:"South Indian",group:"South India",main:["dosa_batter"],extras:["oil"],time:"15 minutes",description:"Crispy dosa made from ready batter.",ingredients:["250–300 ml dosa batter","1–2 tsp oil","Water if needed"],steps:["Stir batter; thin with a little water if necessary.","Heat a flat pan over medium-high heat.","Pour in a ladle of batter and spread into a thin circle.","Drizzle oil around the edges and cook until golden underneath.","Flip briefly if desired, fold and serve."]},
    {name:"Bread Omelette",region:"Indian street style",group:"Across India",main:["bread","egg","onion"],extras:["green_chilli","coriander","oil","salt"],time:"10 minutes",description:"A quick egg and bread meal.",ingredients:["2 eggs","2 slices bread","¼ onion, finely chopped","Coriander or chilli (optional)","1 tsp oil","Salt and pepper"],steps:["Beat eggs with onion, optional coriander or chilli, salt and pepper.","Heat oil in a non-stick pan.","Pour in egg mixture and spread evenly.","Place bread on the wet egg, then carefully flip.","Cook until egg is fully set and serve."]},
    {name:"Oats Porridge",region:"Indian-style",group:"Across India",main:["oats"],extras:[],time:"10 minutes",description:"A simple, quick breakfast.",ingredients:["80 g oats","400 ml milk or water","Pinch of salt (optional)","Fruit or cinnamon (optional)"],steps:["Place oats and milk or water in a saucepan.","Bring to a gentle simmer, stirring regularly.","Cook for 4–6 minutes until creamy.","Add a pinch of salt if desired.","Serve with preferred toppings."]},
    {name:"Fish Tomato Curry",region:"Indian-style",group:"Across India",main:["fish","tomato","onion"],extras:["garlic","ginger","green_chilli","coriander","turmeric","salt"],time:"30 minutes",description:"Fish simmered in tangy tomato gravy.",ingredients:["300 g boneless fish pieces","2 tomatoes, chopped","1 onion, chopped","2 garlic cloves","1 tsp ginger","¼ tsp turmeric","150 ml water","Oil and salt"],steps:["Cook onion in oil until softened.","Add garlic and ginger and stir briefly.","Add tomatoes, turmeric and salt; cook into a sauce.","Add water and simmer for 5 minutes.","Add fish and simmer gently until opaque and flakes easily."]},
    {name:"Cauliflower Poriyal",region:"Tamil Nadu",group:"South India",main:["cauliflower","onion"],extras:["green_chilli","curry_leaves","mustard_seeds","turmeric","oil","salt"],time:"20 minutes",description:"A lightly spiced cauliflower stir-fry.",ingredients:["300 g cauliflower florets","1 onion, sliced","1 tbsp oil","Mustard seeds and curry leaves (optional)","¼ tsp turmeric","Salt and a little water"],steps:["Wash cauliflower and cut into small florets.","Heat oil; add mustard seeds and curry leaves if using.","Add onion and cook until soft.","Add cauliflower, turmeric, salt and a splash of water.","Cover and cook 7–10 minutes until tender; uncover to evaporate excess water."]},
    {name:"Sambar",party:true,region:"Tamil Nadu",group:"South India",main:["lentils","onion","sambar_powder"],extras:["tomato","tamarind","drumstick","carrot","pumpkin","curry_leaves","mustard_seeds","red_chilli","turmeric","asafoetida","coriander","oil","salt"],time:"45 minutes",description:"The classic Tamil lentil and vegetable stew, perfect with rice, idli or dosa.",ingredients:["60 g toor dal, rinsed","1 onion, chopped","1 tomato, chopped (optional)","Mixed vegetables such as carrot, drumstick or pumpkin (optional)","10 g tamarind (optional)","1–1½ tbsp sambar powder","¼ tsp turmeric","Mustard seeds, curry leaves, dried red chilli and a pinch of asafoetida for tempering (optional)","1 tbsp oil","Salt to taste"],steps:["Cook the dal with turmeric and about 300 ml water until completely soft, then mash it. A pressure cooker takes 3–4 whistles; a pan takes 30–40 minutes.","Soak the tamarind in warm water for 10 minutes, squeeze out the pulp and discard the fibres. If you have no tamarind, use an extra tomato for tang.","In another pan, cook the onion, tomato and vegetables in the tamarind water with salt until tender, about 10–12 minutes.","Add the sambar powder and the mashed dal; add water if too thick and simmer for 8–10 minutes.","Heat oil, pop mustard seeds, add the chilli, curry leaves and asafoetida, pour over the sambar and serve."]},
    {name:"Idli",party:true,region:"South Indian",group:"South India",main:["dosa_batter"],extras:["oil"],time:"20 minutes",description:"Soft steamed rice and lentil cakes made from ready batter.",ingredients:["250–300 ml idli batter","A little oil for greasing the moulds","Water for the steamer"],steps:["Stir the batter gently; do not whisk out the air.","Grease the idli moulds lightly with oil.","Fill each mould about three-quarters full.","Steam over boiling water, covered, for 10–12 minutes until a toothpick comes out clean.","Rest for 2 minutes, loosen with a wet spoon and serve with chutney or sambar."]},
    {name:"Curd Rice (Thayir Sadam)",party:true,region:"Tamil Nadu",group:"South India",main:["rice","curd"],extras:["milk","green_chilli","ginger","mustard_seeds","curry_leaves","coriander","asafoetida","red_chilli","oil","salt"],time:"15 minutes",description:"Cooling, creamy rice with a tempering of mustard and curry leaves.",ingredients:["200 g cooked rice, soft and still warm","150 g plain curd (yoghurt)","50–100 ml milk (optional)","1 green chilli and a little ginger, finely chopped (optional)","Mustard seeds, curry leaves and a pinch of asafoetida (optional)","1 tsp oil","Coriander (optional) and salt"],steps:["Mash the warm rice well with the back of a spoon until soft and almost creamy.","Let it cool for a few minutes, then stir in the curd, milk and salt.","Heat oil in a small pan and pop the mustard seeds.","Add chilli, ginger, curry leaves and asafoetida and cook for 20 seconds.","Pour over the rice, mix, top with coriander if you have it and serve at room temperature or chilled."]},
    {name:"Rava Upma",region:"South Indian",group:"South India",main:["rava","onion"],extras:["green_chilli","ginger","mustard_seeds","curry_leaves","peanuts","cashews","ghee","oil","salt"],time:"20 minutes",description:"A soft, savoury semolina breakfast from the Tamil kitchen.",ingredients:["100 g rava (semolina)","1 onion, finely chopped","1 green chilli and a little ginger (optional)","Mustard seeds, curry leaves and a few cashews or peanuts (optional)","About 450 ml water","1½ tbsp oil or ghee","Salt to taste"],steps:["Dry roast the rava in a pan for 3–4 minutes until fragrant, then set aside.","Heat oil or ghee; pop the mustard seeds, then add the nuts, curry leaves, chilli and ginger.","Add the onion and cook until soft.","Pour in the water, add salt and bring to a rolling boil.","Lower the heat, add the rava in a thin stream while stirring to avoid lumps, cover for 2–3 minutes and fluff before serving."]},
    {name:"Semiya Upma",region:"Tamil Nadu",group:"South India",main:["vermicelli","onion"],extras:["carrot","peas","green_chilli","ginger","mustard_seeds","curry_leaves","cashews","ghee","oil","salt"],time:"20 minutes",description:"A light and quick vermicelli breakfast.",ingredients:["100 g vermicelli, broken into short pieces","1 onion, chopped","Carrot and peas (optional)","1 green chilli (optional)","Mustard seeds and curry leaves (optional)","About 250 ml water","1 tbsp oil or ghee","Salt to taste"],steps:["Dry roast the vermicelli in a pan until light golden and set aside (skip if it is already roasted).","Heat oil; pop mustard seeds, then add curry leaves, chilli and onion and cook until soft.","Add carrot and peas if using, with a splash of water, and cook for 3–4 minutes.","Add the water and salt and bring to a boil.","Add the vermicelli, cover and cook on low heat for 3–4 minutes until the water is absorbed; fluff and serve."]},
    {name:"Cabbage Kootu",region:"Tamil Nadu",group:"South India",main:["cabbage","lentils","coconut"],extras:["cumin","green_chilli","mustard_seeds","curry_leaves","turmeric","red_chilli","oil","salt"],time:"30 minutes",description:"Cabbage and lentils in a mild coconut and cumin gravy.",ingredients:["200 g cabbage, finely chopped","50 g moong dal or toor dal, rinsed","3 tbsp grated coconut","½ tsp cumin (optional)","1 green chilli (optional)","¼ tsp turmeric","Mustard seeds, curry leaves and a dried red chilli (optional)","1 tbsp oil","Salt to taste"],steps:["Cook the dal with turmeric and about 250 ml water until soft: about 15 minutes for moong dal, longer for toor dal (or use a pressure cooker).","Add the cabbage and salt and cook for 6–8 minutes until tender.","Grind the coconut with the cumin and green chilli and a splash of water into a coarse paste.","Stir the paste into the dal and cabbage and simmer for 3–4 minutes; do not boil hard.","Heat oil, pop mustard seeds, add curry leaves and red chilli, pour over the kootu and serve with rice."]},
    {name:"Ven Pongal",region:"Tamil Nadu",group:"South India",main:["rice","lentils"],extras:["black_pepper","cumin","ginger","curry_leaves","cashews","ghee","salt"],time:"30 minutes",description:"Comforting rice and moong dal porridge tempered with pepper, cumin and ghee.",ingredients:["100 g rice","40 g moong dal","About 600 ml water","1 tsp black pepper, coarsely crushed","1 tsp cumin","1 tsp ginger, finely chopped (optional)","Curry leaves and a few cashews (optional)","1½ tbsp ghee","Salt to taste"],steps:["Dry roast the moong dal in a pan for 2 minutes until lightly fragrant, then rinse it together with the rice.","Cook the rice and dal with the water and salt until very soft and mushy; a pressure cooker takes about 4 whistles, a pan about 25 minutes.","Mash lightly and loosen with a little hot water until creamy.","Heat ghee and fry the pepper, cumin, ginger, curry leaves and cashews until the cashews are golden.","Stir the tempering into the pongal and serve hot with chutney or sambar."]},
    {name:"Tamarind Rasam (Puli Rasam)",region:"Tamil Nadu",group:"South India",main:["tamarind","tomato"],extras:["rasam_powder","black_pepper","cumin","garlic","lentils","mustard_seeds","curry_leaves","coriander","asafoetida","turmeric","red_chilli","oil","salt"],time:"25 minutes",description:"A thin, peppery and tangy rasam to sip or eat with rice.",ingredients:["15 g tamarind","2 tomatoes, crushed","1–1½ tsp rasam powder (or crushed pepper, cumin and garlic)","¼ tsp turmeric","2–3 tbsp cooked toor dal water (optional)","About 500 ml water","Mustard seeds, curry leaves, a dried red chilli and a pinch of asafoetida for tempering","1 tsp oil","Coriander and salt"],steps:["Soak the tamarind in warm water for 10 minutes, squeeze out the pulp and discard the fibres.","In a pan, combine the tamarind water, crushed tomatoes, turmeric, salt and the rasam powder (or crushed pepper, cumin and garlic) with about 500 ml water.","Simmer for 5–7 minutes until the raw smell of the tamarind is gone.","Add the cooked dal water if using and heat until frothy; do not boil it hard.","Heat oil, pop mustard seeds, add the chilli, curry leaves and asafoetida, pour over the rasam, add coriander and serve."]},
    {name:"Onion Tomato Chutney",region:"Tamil Nadu",group:"South India",main:["onion","tomato","red_chilli"],extras:["garlic","urad_dal","tamarind","mustard_seeds","curry_leaves","oil","salt"],time:"20 minutes",description:"A spicy, rustic chutney for idli and dosa.",ingredients:["1 onion, chopped","2 tomatoes, chopped","3–4 dried red chillies","1 tsp urad dal (optional)","2 garlic cloves (optional)","1½ tbsp oil","Mustard seeds and curry leaves for tempering (optional)","Salt to taste"],steps:["Heat 1 tbsp oil and fry the urad dal and dried red chillies for 1 minute.","Add the garlic and onion and cook until soft and light golden.","Add the tomatoes and salt and cook until completely soft and the oil starts to separate.","Let the mixture cool, then grind to a coarse or smooth chutney, adding a splash of water if needed.","Heat the remaining oil, pop mustard seeds, add curry leaves, pour over the chutney and serve."]},
    {name:"Raw Banana Fry (Vazhakkai Poriyal)",region:"Tamil Nadu",group:"South India",main:["raw_banana"],extras:["mustard_seeds","curry_leaves","coconut","urad_dal","green_chilli","red_chilli","turmeric","oil","salt"],time:"25 minutes",description:"A dry stir-fry of raw plantain with mustard and curry leaves.",ingredients:["2 raw bananas (plantains)","1½ tbsp oil","½ tsp mustard seeds and a few curry leaves (optional)","1 tsp urad dal (optional)","1 green chilli (optional)","¼ tsp turmeric","2 tbsp grated coconut (optional)","Salt to taste"],steps:["Rub a little oil on your hands and knife, peel the bananas and cut them into small cubes; drop them into water with a pinch of turmeric to stop browning.","Boil or steam the cubes for 8–10 minutes until just tender; drain well.","Heat oil, pop the mustard seeds and fry the urad dal, chilli and curry leaves.","Add the banana, turmeric and salt and stir-fry over medium heat for 5–7 minutes until lightly crisp at the edges.","Stir in the coconut if using and serve with rice and sambar or rasam."]},
    {name:"Egg Podimas (Muttai Poriyal)",region:"Tamil Nadu",group:"South India",main:["egg","onion"],extras:["green_chilli","curry_leaves","mustard_seeds","turmeric","coriander","oil","salt"],time:"15 minutes",description:"Soft, spiced scrambled eggs with onion and curry leaves.",ingredients:["3 eggs","1 onion, finely chopped","1 green chilli, chopped (optional)","Mustard seeds and curry leaves (optional)","¼ tsp turmeric","Black pepper (optional)","1 tbsp oil","Coriander and salt"],steps:["Heat oil, pop mustard seeds and add curry leaves if using.","Add the onion and green chilli and cook until the onion is soft and golden.","Add turmeric and salt and stir for 10 seconds.","Break the eggs into the pan and stir gently until cooked through and crumbly, 3–4 minutes.","Finish with pepper and coriander and serve with rice or chapati."]},
    {name:"Beetroot Poriyal",party:true,region:"Tamil Nadu",group:"South India",main:["beetroot"],extras:["coconut","mustard_seeds","urad_dal","curry_leaves","green_chilli","onion","oil","salt"],time:"20 minutes",description:"A bright pink stir-fry finished with coconut.",ingredients:["2 beetroots, peeled and finely diced or grated","1 tbsp oil","½ tsp mustard seeds (optional)","1 tsp urad dal (optional)","Curry leaves (optional)","1 green chilli (optional)","2 tbsp grated coconut (optional)","Salt and a splash of water"],steps:["Heat oil; pop the mustard seeds and fry the urad dal, curry leaves and chilli.","Add the beetroot, salt and a splash of water.","Cover and cook on medium-low heat for 8–10 minutes until tender, stirring occasionally.","Uncover and cook for 2 minutes to dry off any excess water.","Stir in the coconut and serve."]},
    {name:"Dal Tadka",party:true,region:"Punjabi",group:"North India",main:["lentils","onion","tomato"],extras:["garlic","ginger","green_chilli","cumin","turmeric","chilli_powder","garam_masala","coriander","ghee","oil","salt"],time:"35 minutes",description:"Creamy yellow dal finished with a sizzling garlic and cumin tempering.",ingredients:["100 g toor dal (or half toor, half moong), rinsed","1 onion, chopped","1 tomato, chopped","3 garlic cloves, chopped","1 tsp ginger, chopped","1 green chilli, slit","½ tsp turmeric","½ tsp cumin seeds","½ tsp chilli powder","1 tbsp ghee or oil","Fresh coriander (optional)","Salt to taste"],steps:["Boil the dal with turmeric and about 400 ml water until completely soft: 3–4 whistles in a pressure cooker, or about 30 minutes in a pan. Mash lightly and add salt.","Heat ghee in a pan, add the cumin seeds and let them sizzle.","Add the onion, garlic, ginger and green chilli and cook until golden.","Add the tomato and chilli powder and cook until soft and oily at the edges.","Pour in the dal, simmer for 5 minutes, loosen with hot water if needed and finish with coriander."]},
    {name:"Rajma Masala",party:true,region:"Punjabi",group:"North India",main:["rajma","onion","tomato"],extras:["garlic","ginger","green_chilli","cumin","turmeric","chilli_powder","coriander_powder","garam_masala","coriander","oil","salt"],time:"40 minutes",description:"Kidney beans simmered in a thick, spiced onion and tomato gravy, great with rice.",ingredients:["1 can (400 g) cooked kidney beans, drained","1 onion, finely chopped","2 tomatoes, pureed","3 garlic cloves, chopped","1 tsp ginger, chopped","½ tsp cumin seeds","½ tsp turmeric","1 tsp coriander powder","½ tsp chilli powder","½ tsp garam masala","2 tbsp oil","Fresh coriander (optional)","Salt to taste"],steps:["Heat oil and add the cumin seeds.","Add the onion and cook until golden brown.","Add the garlic and ginger and cook for 1 minute.","Add the tomato puree, turmeric, coriander powder and chilli powder; cook for 8 minutes until the oil separates.","Add the beans, 250 ml water and salt; simmer for 15–20 minutes, mashing a few beans to thicken. Finish with garam masala and coriander. If you use dried beans instead of canned, soak them overnight and boil them hard for at least 10 minutes, then cook until completely soft before using."]},
    {name:"Palak Paneer",party:true,region:"Punjabi",group:"North India",main:["spinach","paneer"],extras:["onion","tomato","garlic","ginger","green_chilli","cumin","turmeric","garam_masala","ghee","oil","salt"],time:"30 minutes",description:"Paneer cubes in a smooth, mildly spiced spinach gravy.",ingredients:["200 g spinach","150 g paneer, cubed","1 onion, chopped","1 tomato, chopped","2 garlic cloves, chopped","1 tsp ginger, chopped","1 green chilli","½ tsp cumin seeds","¼ tsp turmeric","½ tsp garam masala","1 tbsp oil or ghee","A splash of milk or cream (optional)","Salt to taste"],steps:["Boil the spinach for 2 minutes, drain and cool in cold water, then blend smooth with the green chilli.","Heat oil, add the cumin seeds, then the onion, and cook until golden.","Add the garlic, ginger, tomato and turmeric and cook until soft.","Add the spinach puree and salt and simmer gently for 5 minutes.","Add the paneer and garam masala, simmer for 3–4 minutes and finish with a splash of milk or cream if you like."]},
    {name:"Aloo Gobi",party:true,region:"Punjabi",group:"North India",main:["potato","cauliflower"],extras:["onion","tomato","ginger","green_chilli","cumin","turmeric","coriander_powder","garam_masala","coriander","oil","salt"],time:"30 minutes",description:"A dry, golden potato and cauliflower stir-fry with everyday spices.",ingredients:["2 potatoes, diced","300 g cauliflower florets","1 onion, chopped","1 tomato, chopped (optional)","1 tsp ginger, chopped","1 green chilli","½ tsp cumin seeds","½ tsp turmeric","1 tsp coriander powder","½ tsp garam masala","2 tbsp oil","Fresh coriander and salt"],steps:["Heat oil, add the cumin seeds, then the onion, ginger and green chilli; cook until golden.","Add the tomato (if using), turmeric and coriander powder and cook for 2 minutes.","Add the potatoes, cauliflower and salt and stir well.","Cover and cook on low heat for 15–18 minutes, stirring now and then, until both vegetables are tender.","Finish with garam masala and coriander."]},
    {name:"Baingan Bharta",region:"Punjabi",group:"North India",main:["aubergine","onion","tomato"],extras:["garlic","ginger","green_chilli","cumin","turmeric","chilli_powder","garam_masala","coriander","oil","salt"],time:"40 minutes",description:"Smoky roasted aubergine mashed with onion, tomato and spices.",ingredients:["1 large aubergine","1 onion, finely chopped","2 tomatoes, chopped","3 garlic cloves, chopped","1 tsp ginger, chopped","1 green chilli","½ tsp cumin seeds","¼ tsp turmeric","½ tsp chilli powder","½ tsp garam masala","2 tbsp oil","Fresh coriander and salt"],steps:["Prick the aubergine in a few places and roast it over a gas flame, turning often, for 10–15 minutes, or in a 200°C oven for 35–40 minutes, until the skin is charred and the flesh is very soft.","Cool slightly, peel off the skin and mash the flesh.","Heat oil, add the cumin seeds, then the onion, garlic, ginger and green chilli, and cook until golden.","Add the tomatoes, turmeric and chilli powder and cook until soft and oily.","Add the mashed aubergine and salt, cook for 5–6 minutes, and finish with garam masala and coriander."]},
    {name:"Bhindi Masala",region:"North Indian",group:"North India",main:["okra","onion","tomato"],extras:["ginger","green_chilli","cumin","turmeric","coriander_powder","chilli_powder","garam_masala","oil","salt"],time:"25 minutes",description:"Crisp-tender okra cooked with onion, tomato and spices.",ingredients:["250 g okra, washed, dried and cut into rounds","1 onion, sliced","1 tomato, chopped","1 tsp ginger, chopped","1 green chilli, slit","½ tsp cumin seeds","¼ tsp turmeric","1 tsp coriander powder","½ tsp chilli powder","½ tsp garam masala","2 tbsp oil","Salt to taste"],steps:["Make sure the okra is completely dry before cutting, so it does not turn slimy.","Heat 1 tbsp oil and fry the okra for 8–10 minutes, stirring often, until it is no longer sticky. Set aside.","In the same pan, heat the remaining oil, add the cumin seeds, then the onion, ginger and green chilli, and cook until golden.","Add the tomato and the spices and cook until soft.","Return the okra, add salt and cook uncovered for 3–4 minutes. Finish with garam masala."]},
    {name:"Matar Paneer",party:true,region:"Punjabi",group:"North India",main:["peas","paneer","tomato","onion"],extras:["garlic","ginger","green_chilli","cumin","turmeric","chilli_powder","coriander_powder","garam_masala","coriander","oil","salt"],time:"30 minutes",description:"Green peas and paneer in a rich tomato and onion gravy.",ingredients:["100 g green peas (fresh or frozen)","150 g paneer, cubed","1 onion, chopped","2 tomatoes, pureed","2 garlic cloves, chopped","1 tsp ginger, chopped","½ tsp cumin seeds","¼ tsp turmeric","½ tsp chilli powder","1 tsp coriander powder","½ tsp garam masala","2 tbsp oil","Fresh coriander and salt"],steps:["Heat oil, add the cumin seeds and the onion, and cook until golden.","Add the garlic and ginger and cook for 1 minute.","Add the tomato puree and the spices and cook for 8 minutes until the oil separates.","Add the peas, 150 ml water and salt and simmer for 5 minutes.","Add the paneer and garam masala, simmer for 3–4 minutes and finish with coriander."]},
    {name:"Egg Bhurji",region:"Mumbai street style",group:"West India",main:["egg","onion","tomato"],extras:["green_chilli","turmeric","chilli_powder","coriander","oil","salt"],time:"15 minutes",description:"Spicy scrambled eggs with onion and tomato, the way they are made at Mumbai street stalls.",ingredients:["3 eggs","1 onion, finely chopped","1 tomato, chopped","1 green chilli, chopped","¼ tsp turmeric","¼ tsp chilli powder","1 tbsp oil","Fresh coriander and salt"],steps:["Heat oil and cook the onion and green chilli until soft and golden.","Add the tomato, turmeric, chilli powder and salt and cook for 2–3 minutes until mushy.","Beat the eggs lightly and pour them into the pan.","Stir continuously on medium heat until the eggs are cooked through and crumbly, 3–4 minutes.","Finish with coriander and serve with bread, chapati or rice."]},
    {name:"Kanda Poha",region:"Maharashtrian",group:"West India",main:["poha","onion"],extras:["peanuts","green_chilli","mustard_seeds","curry_leaves","turmeric","lemon","coriander","oil","salt"],time:"15 minutes",description:"A light flattened-rice breakfast with onion, peanuts and lemon.",ingredients:["100 g thick poha (flattened rice)","1 onion, finely chopped","2 tbsp peanuts","1 green chilli, chopped","½ tsp mustard seeds","A few curry leaves","¼ tsp turmeric","Juice of ½ lemon","1 tbsp oil","Fresh coriander, salt and a pinch of sugar"],steps:["Rinse the poha in a sieve under running water for about a minute until it softens but does not turn mushy. Drain for 5 minutes and mix in salt and a pinch of sugar.","Heat oil, fry the peanuts until golden, then add the mustard seeds, curry leaves and green chilli.","Add the onion and cook until soft.","Add the turmeric and poha and mix gently for 2–3 minutes until hot.","Switch off the heat, add the lemon juice and coriander and serve."]},
    {name:"Methi Thepla",region:"Gujarati",group:"West India",main:["wheat_flour","fenugreek"],extras:["curd","gram_flour","ginger","green_chilli","turmeric","chilli_powder","cumin","oil","salt"],time:"35 minutes",description:"Soft Gujarati flatbreads flavoured with fresh fenugreek leaves, ideal for travel and tiffin.",ingredients:["150 g wheat flour (atta)","50 g fresh methi leaves, chopped","2 tbsp curd","1 tbsp gram flour (optional)","½ tsp turmeric","½ tsp chilli powder","½ tsp cumin seeds","1 tsp ginger and green chilli paste","2 tbsp oil, plus more for cooking","Salt and water as needed"],steps:["Mix the flour, methi, curd, gram flour, spices, ginger-chilli paste, salt and 2 tbsp oil.","Add a little water at a time and knead into a soft dough. Rest it for 10 minutes.","Divide into 8 balls and roll each into a thin round, dusting with flour as needed.","Cook each thepla on a hot tawa, brushing a little oil on both sides, until golden brown spots appear.","Serve warm with curd or pickle."]},
    {name:"Gujarati Kadhi",region:"Gujarati",group:"West India",main:["curd","gram_flour"],extras:["ginger","green_chilli","cumin","mustard_seeds","curry_leaves","turmeric","red_chilli","ghee","oil","salt"],time:"25 minutes",description:"A light, tangy and slightly sweet yoghurt soup served with rice or khichdi.",ingredients:["250 g curd, slightly sour","2 tbsp gram flour","500 ml water","¼ tsp turmeric","1 tsp ginger and green chilli, finely chopped","1 tsp sugar (optional)","Salt to taste","1 tbsp ghee, for the tempering","½ tsp mustard seeds","½ tsp cumin seeds","A few curry leaves","1 dried red chilli"],steps:["Whisk the curd, gram flour and water until completely smooth, with no lumps.","Add the turmeric, salt, ginger-chilli and sugar, and bring to a gentle boil over medium heat, stirring constantly.","Lower the heat and simmer for 12–15 minutes, stirring often so the kadhi does not split.","Heat ghee in a small pan, add the mustard seeds, cumin, curry leaves and red chilli, and let them sizzle.","Pour the tempering into the kadhi and serve hot with rice or khichdi."]},
    {name:"Besan Chilla",region:"North Indian",group:"North India",main:["gram_flour","onion"],extras:["tomato","green_chilli","ginger","cumin","turmeric","coriander","oil","salt"],time:"15 minutes",description:"Savoury gram flour pancakes with onion, quick enough for any breakfast.",ingredients:["100 g gram flour (besan)","1 onion, finely chopped","1 tomato, finely chopped (optional)","1 green chilli, chopped","¼ tsp turmeric","½ tsp cumin seeds","About 150 ml water","Fresh coriander and salt","Oil for cooking"],steps:["Whisk the gram flour, water, turmeric, cumin and salt into a smooth, pourable batter with no lumps.","Stir in the onion, tomato, green chilli and coriander and rest for 5 minutes.","Heat a non-stick pan over medium heat and grease it lightly.","Pour a ladle of batter, spread it into a round and cook for 2–3 minutes.","Drizzle a little oil around the edge, flip, cook for 2 more minutes and serve with chutney or curd."]},
    {name:"Moong Dal Khichdi",region:"Pan-Indian",group:"Across India",main:["rice","lentils"],extras:["ghee","cumin","ginger","green_chilli","turmeric","black_pepper","curry_leaves","salt"],time:"30 minutes",description:"Comforting one-pot rice and dal, loved in homes across India.",ingredients:["100 g rice","50 g moong dal","About 600 ml water","½ tsp turmeric","1 tsp ginger, chopped","1 green chilli, slit","½ tsp cumin seeds","1 tbsp ghee","Salt to taste"],steps:["Rinse the rice and dal together.","Cook with the water, turmeric and salt until very soft and mushy: about 3 whistles in a pressure cooker, or 25 minutes in a covered pan.","Heat ghee in a small pan and add the cumin seeds, ginger and green chilli.","Stir the tempering into the khichdi and loosen with a little hot water if needed.","Serve hot with curd, pickle or papad."]},
    {name:"Jeera Rice",party:true,region:"North Indian",group:"North India",main:["rice","cumin"],extras:["ghee","oil","salt"],time:"30 minutes",description:"Fragrant basmati rice tempered with cumin seeds.",ingredients:["150 g basmati rice","1 tsp cumin seeds","1 tbsp ghee or oil","300 ml water","Salt to taste"],steps:["Rinse the rice until the water runs clear and soak it for 20 minutes, then drain.","Heat ghee in a pan and add the cumin seeds until they sizzle.","Add the rice and stir gently for 1 minute.","Add the water and salt, bring to a boil, then cover and cook on the lowest heat for 12–15 minutes.","Rest for 5 minutes, then fluff with a fork."]},
    {name:"Aloo Paratha",region:"Punjabi",group:"North India",main:["wheat_flour","potato"],extras:["green_chilli","ginger","cumin","coriander","chilli_powder","garam_masala","ghee","oil","salt"],time:"40 minutes",description:"Whole wheat flatbreads stuffed with spiced mashed potato.",ingredients:["150 g wheat flour (atta)","2 medium potatoes, boiled and mashed","1 green chilli, finely chopped","1 tsp ginger, finely chopped","½ tsp cumin seeds","½ tsp chilli powder","½ tsp garam masala","Fresh coriander","Ghee or oil for cooking","Salt and water as needed"],steps:["Knead the flour with a pinch of salt and enough water into a soft dough. Rest it for 15 minutes.","Mix the mashed potato with the green chilli, ginger, cumin, chilli powder, garam masala, coriander and salt.","Divide the dough into 4 balls. Flatten each, place a portion of filling in the centre, seal the edges and roll out gently.","Cook each paratha on a hot tawa, spreading ghee on both sides, until golden brown spots appear.","Serve hot with curd or pickle."]},
    {name:"Macher Jhol",region:"Bengali",group:"East India",main:["fish","potato"],extras:["tomato","ginger","green_chilli","cumin","turmeric","chilli_powder","coriander","oil","salt"],time:"30 minutes",description:"A light Bengali fish curry with potato, served with plain rice.",ingredients:["300 g firm fish pieces, such as rohu","1 potato, cut into wedges","1 tomato, chopped","1 tsp ginger paste","½ tsp turmeric","½ tsp chilli powder","½ tsp cumin seeds","2 green chillies, slit","2 tbsp mustard oil or any cooking oil","400 ml water","Fresh coriander and salt"],steps:["Rub the fish with salt and a pinch of turmeric and leave for 10 minutes.","Heat the oil (if you use mustard oil, heat it until it just smokes, then lower the heat) and fry the fish for 1 minute on each side. Set aside.","In the same oil, fry the potato wedges until lightly golden.","Add the cumin seeds, ginger paste, tomato, turmeric and chilli powder and cook until soft.","Add the water and salt, boil, and simmer for 8–10 minutes until the potato is nearly tender.","Gently add the fish and green chillies, simmer for 5 minutes until the fish is cooked, and finish with coriander."]},
    {name:"Chicken Biryani",region:"Hyderabadi",group:"South India",party:true,main:["rice", "chicken", "onion", "curd"],extras:["ginger", "garlic", "green_chilli", "mint", "coriander", "garam_masala", "turmeric", "chilli_powder", "ghee", "oil", "salt"],time:"60 minutes",description:"Fragrant layered rice and spiced chicken, cooked on dum (sealed, on low heat).",ingredients:["200 g basmati rice", "300 g chicken pieces", "2 onions, thinly sliced", "100 g plain curd (yoghurt)", "1 tbsp ginger-garlic paste", "2 green chillies, slit", "1 tsp chilli powder", "½ tsp turmeric", "1 tsp garam masala", "20 g mint and coriander leaves, chopped", "2 tbsp ghee or oil", "Salt to taste"],steps:["Rinse the rice and soak it in water for 20 minutes. Mix the chicken with the curd, ginger-garlic paste, chilli powder, turmeric, garam masala, half the herbs and salt, and leave it to marinate while you cook the onions.", "Heat the ghee or oil in a wide heavy pan and fry the onions until deep golden brown. Take out about a third and keep them for the top.", "Add the marinated chicken to the pan and cook for 10 minutes, stirring now and then, until it is nearly cooked and the masala is thick.", "Boil plenty of salted water, add the drained rice and cook for about 5 minutes until it is 70% cooked. Drain well.", "Spread the rice over the chicken. Top with the reserved onions, the green chillies and the remaining herbs. Cover tightly with a lid (put foil under the lid for a better seal) and cook on the lowest heat for 15–20 minutes.", "Rest for 5 minutes, then mix gently from the bottom. Check the chicken is cooked through and serve with raita."]},
    {name:"Kerala Egg Roast",region:"Kerala",group:"South India",main:["egg", "onion", "tomato"],extras:["curry_leaves", "ginger", "garlic", "chilli_powder", "coriander_powder", "turmeric", "garam_masala", "oil", "salt"],time:"30 minutes",description:"Boiled eggs in a dark, spicy onion-tomato masala.",ingredients:["3 eggs, hard-boiled and peeled", "2 onions, thinly sliced", "2 tomatoes, chopped", "1 tsp ginger-garlic paste", "1 tsp chilli powder", "1 tsp coriander powder", "¼ tsp turmeric", "½ tsp garam masala", "A few curry leaves (optional)", "2 tbsp coconut oil or any cooking oil", "Salt to taste"],steps:["Boil the eggs for 9–10 minutes, cool them in cold water and peel them.", "Heat the oil, add the curry leaves and the onions with a pinch of salt. Cook for about 10 minutes until deep golden brown.", "Add the ginger-garlic paste and cook for 1 minute.", "Add the tomatoes, chilli powder, coriander powder, turmeric and salt. Cook for 8 minutes, adding a splash of water if it sticks, until it becomes a thick dark masala.", "Add the eggs, turn them gently to coat, sprinkle the garam masala and cook for 2 minutes. Serve with rice or parotta."]},
    {name:"Tomato Pappu",region:"Andhra",group:"South India",main:["lentils", "tomato"],extras:["onion", "green_chilli", "garlic", "turmeric", "mustard_seeds", "cumin", "curry_leaves", "red_chilli", "oil", "salt"],time:"30 minutes",description:"Andhra-style dal with soft tomatoes and a garlic tempering.",ingredients:["100 g toor dal, rinsed", "2 tomatoes, chopped", "1 small onion, chopped", "2 green chillies, slit", "¼ tsp turmeric", "400 ml water", "1 tbsp oil", "½ tsp mustard seeds", "½ tsp cumin seeds", "2 garlic cloves, sliced", "1 dried red chilli", "A few curry leaves (optional)", "Salt to taste"],steps:["Cook the dal with the water, turmeric, tomatoes, onion and green chillies until completely soft: 3 whistles in a pressure cooker, or about 25–30 minutes in a covered pan.", "Mash everything with the back of a ladle, add salt and a little hot water if it is too thick.", "Heat the oil and add the mustard seeds. When they pop, add the cumin, garlic, dried red chilli and curry leaves and fry until the garlic is golden.", "Pour the tempering over the dal, mix and serve hot with rice and a spoon of ghee."]},
    {name:"Bisi Bele Bath",region:"Karnataka",group:"South India",party:true,main:["rice", "lentils", "carrot"],extras:["beans", "peas", "onion", "tomato", "tamarind", "sambar_powder", "turmeric", "mustard_seeds", "curry_leaves", "ghee", "salt"],time:"45 minutes",description:"Karnataka's spicy, soft rice and dal one-pot with vegetables.",ingredients:["100 g rice", "50 g toor dal", "1 carrot, diced", "75 g green beans, chopped", "50 g peas", "1 onion, chopped", "1 tomato, chopped", "10 g tamarind, soaked in a little warm water", "1½ tbsp sambar powder (or bisi bele bath powder)", "¼ tsp turmeric", "700 ml water", "1 tbsp ghee", "1 tsp mustard seeds", "A few curry leaves", "Salt to taste"],steps:["Cook the rice and dal together with the turmeric and 500 ml of the water until very soft and mushy: about 30 minutes in a covered pan, or 4 whistles in a pressure cooker.", "Squeeze the tamarind in its water and discard the fibres. In another pan, cook the onion, tomato, carrot, beans and peas with the tamarind water, sambar powder, salt and the rest of the water for 10–12 minutes until tender.", "Add the cooked rice and dal and mix well. Simmer for 5 minutes, adding hot water until it is a thick, loose porridge. It thickens as it stands, so keep it slightly runny.", "Heat the ghee, pop the mustard seeds, add the curry leaves and pour over the top. Serve hot with papad or a spoon of ghee."]},
    {name:"Avial",region:"Kerala",group:"South India",party:true,main:["coconut", "curd", "carrot"],extras:["beans", "raw_banana", "green_chilli", "cumin", "curry_leaves", "turmeric", "oil", "salt"],time:"35 minutes",description:"Mixed vegetables in a coconut and curd sauce, finished with coconut oil.",ingredients:["1 carrot, cut into batons", "150 g green beans, cut into batons", "1 raw banana (plantain), peeled and cut into batons", "75 g grated coconut", "2 green chillies", "½ tsp cumin seeds", "150 g plain curd (yoghurt), whisked", "¼ tsp turmeric", "150 ml water", "A few curry leaves", "1 tbsp coconut oil", "Salt to taste"],steps:["Put the vegetables in a pan with the turmeric, salt and water. Cover and cook for 10–12 minutes until just tender.", "Grind the coconut, green chillies and cumin to a coarse paste with 1–2 tablespoons of water.", "Add the coconut paste to the vegetables and cook for 3 minutes.", "Turn the heat to the lowest setting, stir in the whisked curd and warm through for 1 minute. Do not boil, or the curd may split.", "Switch off the heat, stir in the curry leaves and coconut oil and serve with rice."]},
    {name:"Mysore Rasam",region:"Karnataka",group:"South India",party:true,main:["lentils", "tomato"],extras:["coconut", "black_pepper", "cumin", "coriander_powder", "red_chilli", "curry_leaves", "mustard_seeds", "tamarind", "ghee", "coriander", "salt"],time:"35 minutes",description:"A rich rasam made with a freshly ground coconut and pepper masala.",ingredients:["50 g toor dal", "2 tomatoes, chopped", "2 tbsp grated coconut", "1 tsp coriander powder", "½ tsp cumin seeds", "½ tsp black pepper, crushed", "2 dried red chillies", "10 g tamarind, soaked in a little warm water", "¼ tsp turmeric", "500 ml water", "1 tsp ghee", "½ tsp mustard seeds and a few curry leaves", "Coriander leaves (optional)", "Salt to taste"],steps:["Cook the dal with 250 ml of the water and the turmeric until very soft, then mash it.", "Lightly roast the cumin, pepper and 1 red chilli in a dry pan for 1 minute. Grind with the coconut, coriander powder and a little water into a paste.", "Squeeze the tamarind in its water and discard the fibres. Cook the tomatoes with the tamarind water, the remaining water and salt for 8–10 minutes.", "Add the mashed dal and the ground paste. Warm gently for 3–4 minutes until frothy. Do not boil hard.", "Heat the ghee, pop the mustard seeds, add the remaining chilli and curry leaves and pour over the rasam. Add coriander and serve."]},
    {name:"Cucumber Raita",region:"North Indian",group:"North India",party:true,main:["curd", "cucumber"],extras:["cumin", "green_chilli", "coriander", "mint", "black_pepper", "salt"],time:"10 minutes",description:"Cool whisked curd with cucumber. The perfect partner for biryani and spicy curries.",ingredients:["250 g plain curd (yoghurt)", "1 cucumber, grated or finely chopped", "½ tsp roasted cumin powder (optional)", "1 green chilli, finely chopped (optional)", "Coriander or mint leaves (optional)", "Salt to taste"],steps:["Whisk the curd until smooth.", "Squeeze the grated cucumber lightly to remove extra water and add it to the curd.", "Stir in the cumin, green chilli and salt.", "Chill for 15 minutes if you have time, top with coriander or mint and serve cold."]},
    {name:"Dal Makhani",region:"Punjabi",group:"North India",party:true,main:["urad_dal", "onion", "tomato"],extras:["rajma", "ginger", "garlic", "ghee", "milk", "garam_masala", "chilli_powder", "salt"],time:"60 minutes",description:"Creamy slow-cooked black lentils with butter. Soak the dal overnight.",ingredients:["100 g whole black urad dal, soaked overnight", "2 tbsp rajma (kidney beans), soaked overnight (optional)", "1 onion, finely chopped", "2 tomatoes, pureed", "1 tbsp ginger-garlic paste", "1 tsp chilli powder", "1 tsp garam masala", "2 tbsp butter or ghee", "3 tbsp milk or cream", "700 ml water", "Salt to taste"],steps:["Drain the soaked dal and rajma. Cook them with the water and a little salt until very soft: about 35 minutes (5–6 whistles) in a pressure cooker, or 1½–2 hours in a covered pan.", "Heat half the butter in a pan, cook the onion until golden, add the ginger-garlic paste and cook for 1 minute.", "Add the tomato puree and chilli powder and cook until the oil separates from the masala.", "Add the cooked dal with its liquid. Mash a few spoonfuls against the side of the pan and simmer for 20 minutes, stirring often, until thick and creamy.", "Stir in the garam masala, milk or cream and the rest of the butter. Check the salt and serve with rice or naan."]},
    {name:"Kadhi Pakora",region:"Punjabi",group:"North India",party:true,main:["curd", "gram_flour", "onion"],extras:["turmeric", "cumin", "red_chilli", "green_chilli", "ginger", "oil", "salt"],time:"45 minutes",description:"Tangy curd and gram flour curry with crisp onion fritters.",ingredients:["250 g sour curd", "3 tbsp gram flour (besan), for the kadhi", "4 tbsp gram flour (besan), for the pakoras", "1 onion, thinly sliced", "500 ml water", "½ tsp turmeric", "1 green chilli, chopped (optional)", "½ tsp cumin seeds, for the pakoras", "1 tbsp oil, for the tempering", "½ tsp cumin seeds, for the tempering", "1 dried red chilli", "Oil for frying", "Salt to taste"],steps:["Whisk the curd, 3 tablespoons of gram flour, the turmeric, salt and water until completely smooth.", "Cook it on low heat, stirring often, for about 20 minutes until it thickens slightly and tastes cooked, not raw.", "Meanwhile, mix the onion, remaining gram flour, green chilli, cumin seeds and salt with just enough water to make a thick batter that coats the onion.", "Heat oil for frying and drop in small spoonfuls of the batter. Fry for 4–5 minutes until golden and crisp, then drain.", "Heat the tablespoon of oil, add the cumin seeds and dried red chilli and pour this over the kadhi.", "Add the pakoras to the kadhi, simmer for 5 minutes and serve with rice."]},
    {name:"Jeera Aloo",region:"Punjabi",group:"North India",party:true,main:["potato"],extras:["cumin", "green_chilli", "turmeric", "coriander_powder", "coriander", "lemon", "ghee", "oil", "salt"],time:"20 minutes",description:"Boiled potatoes tossed with cumin seeds, a simple dry side for rotis and dal.",ingredients:["3 potatoes, boiled and cubed", "1 tbsp ghee or oil", "1 tsp cumin seeds", "1 green chilli, chopped (optional)", "½ tsp turmeric", "½ tsp coriander powder", "Fresh coriander and a squeeze of lemon (optional)", "Salt to taste"],steps:["Heat the ghee or oil in a pan and add the cumin seeds. Let them sizzle for 20 seconds.", "Add the green chilli, turmeric and coriander powder and stir for 10 seconds.", "Add the potatoes and salt and toss gently over medium heat for 5–7 minutes until lightly golden.", "Finish with coriander and a squeeze of lemon and serve hot."]},
    {name:"Paneer Bhurji",region:"Punjabi",group:"North India",main:["paneer", "onion", "tomato"],extras:["green_chilli", "ginger", "turmeric", "chilli_powder", "garam_masala", "coriander", "oil", "salt"],time:"20 minutes",description:"Crumbled paneer scrambled with onion, tomato and spices.",ingredients:["200 g paneer, crumbled", "1 onion, finely chopped", "1 tomato, chopped", "1 green chilli, chopped (optional)", "1 tsp ginger, grated (optional)", "¼ tsp turmeric", "½ tsp chilli powder", "½ tsp garam masala (optional)", "1 tbsp oil", "Fresh coriander (optional)", "Salt to taste"],steps:["Heat the oil and cook the onion with the green chilli and ginger until soft.", "Add the tomato, turmeric, chilli powder and salt and cook for 4–5 minutes until soft and pulpy.", "Add the crumbled paneer and cook for 3–4 minutes, stirring gently.", "Sprinkle the garam masala and coriander and serve with roti, paratha or bread."]},
    {name:"Veg Pulao",region:"North Indian",group:"North India",party:true,main:["rice", "carrot", "peas"],extras:["beans", "onion", "cumin", "ginger", "garlic", "green_chilli", "garam_masala", "ghee", "oil", "salt"],time:"30 minutes",description:"Fragrant basmati rice cooked with vegetables and whole spices.",ingredients:["200 g basmati rice, rinsed", "1 carrot, diced", "75 g green peas", "75 g green beans, chopped", "1 onion, sliced", "1 tsp cumin seeds", "2 green chillies, slit", "1 tsp ginger-garlic paste", "½ tsp garam masala", "2 tbsp ghee or oil", "350 ml water", "Salt to taste"],steps:["Soak the rinsed rice in water for 15 minutes if you have time, then drain.", "Heat the ghee or oil, add the cumin seeds and the onion and cook until golden.", "Add the ginger-garlic paste and green chillies, then the vegetables, and stir for 2 minutes.", "Add the rice and stir for 1 minute. Add the water, salt and garam masala and bring to a boil.", "Cover and cook on the lowest heat for 12–15 minutes until the water is absorbed. Rest for 5 minutes, fluff with a fork and serve."]},
    {name:"Pav Bhaji",region:"Mumbai street style",group:"West India",party:true,main:["potato", "onion", "tomato"],extras:["cauliflower", "peas", "capsicum", "bread", "ginger", "garlic", "garam_masala", "chilli_powder", "coriander", "lemon", "salt"],time:"40 minutes",description:"Buttery, spiced mashed vegetables served with soft pav buns.",ingredients:["3 potatoes, peeled and diced", "150 g cauliflower florets", "75 g green peas", "1 capsicum, finely chopped (optional)", "2 onions, finely chopped", "3 tomatoes, chopped", "1 tbsp ginger-garlic paste", "1½ tbsp pav bhaji masala (or 1 tbsp garam masala and 1 tsp chilli powder)", "2 tbsp butter or oil", "150 ml water", "6 pav buns or soft bread rolls", "Lemon wedges and coriander, to serve", "Salt to taste"],steps:["Boil the potatoes, cauliflower and peas in water until very soft, about 12–15 minutes. Drain and mash them roughly.", "Heat the butter in a wide pan and cook the onions until soft. Add the ginger-garlic paste and capsicum and cook for 2 minutes.", "Add the tomatoes, salt and the masala and cook for 6–8 minutes until the tomatoes turn mushy.", "Add the mashed vegetables and the water. Mash everything together in the pan and cook for 10 minutes, adding small splashes of water if it gets too thick.", "Split the pav buns and toast them in a little butter until golden.", "Serve the bhaji topped with a knob of butter, coriander and a squeeze of lemon, with the pav on the side."]},
    {name:"Batata Vada",region:"Maharashtrian",group:"West India",party:true,main:["potato", "gram_flour"],extras:["green_chilli", "ginger", "garlic", "turmeric", "mustard_seeds", "curry_leaves", "coriander", "lemon", "oil", "salt"],time:"45 minutes",description:"Spiced potato balls dipped in gram flour batter and fried until crisp.",ingredients:["3 potatoes, boiled and mashed", "1 tbsp oil, for the filling", "1 tsp mustard seeds", "2 green chillies, finely chopped", "1 tsp ginger-garlic paste", "½ tsp turmeric, for the filling", "A few curry leaves", "Juice of ½ lemon", "1 tbsp chopped coriander", "100 g gram flour (besan), for the batter", "¼ tsp turmeric, for the batter", "About 100 ml water", "Oil for deep-frying", "Salt to taste"],steps:["Heat the tablespoon of oil, add the mustard seeds and let them pop. Add the chillies, ginger-garlic paste, curry leaves and turmeric and stir for 1 minute.", "Mix this into the mashed potato with salt, lemon juice and coriander. Shape into lemon-sized balls.", "Whisk the gram flour, turmeric, a pinch of salt and the water into a smooth, thick batter that coats the back of a spoon.", "Heat oil for deep-frying on medium heat. Dip each ball in the batter and fry for 4–5 minutes, turning, until golden and crisp. Do not crowd the pan.", "Drain on paper and serve hot with chutney, or tucked into a pav."]},
    {name:"Dhokla",region:"Gujarati",group:"West India",party:true,main:["gram_flour", "curd"],extras:["lemon", "ginger", "green_chilli", "mustard_seeds", "curry_leaves", "turmeric", "coriander", "oil", "salt"],time:"30 minutes",description:"Soft, spongy steamed gram flour cake with a mustard tempering.",ingredients:["150 g gram flour (besan)", "100 g plain curd (yoghurt)", "150 ml water", "1 tsp ginger and green chilli paste", "1 tsp sugar", "½ tsp turmeric", "1 tbsp lemon juice", "1 tsp fruit salt (Eno) or ½ tsp baking soda", "1 tbsp oil, for the tempering", "1 tsp mustard seeds", "A few curry leaves", "2 green chillies, slit", "Salt to taste"],steps:["Whisk the gram flour, curd and water into a smooth, lump-free batter and rest it for 10 minutes.", "Stir in the ginger-chilli paste, sugar, turmeric, lemon juice and salt. Grease a plate or tin and bring water to a boil in your steamer.", "Add the fruit salt to the batter, stir gently for a few seconds until frothy and pour it straight into the greased tin.", "Steam for 12–15 minutes until a toothpick comes out clean. Let it cool for 5 minutes and cut into squares.", "Heat the oil, pop the mustard seeds, add the curry leaves and green chillies, then 3 tablespoons of water. Pour over the dhokla and serve with chutney."]},
    {name:"Undhiyu-style Mixed Vegetables",region:"Gujarati",group:"West India",main:["potato", "aubergine", "raw_banana"],extras:["peas", "coconut", "green_chilli", "ginger", "coriander", "coriander_powder", "turmeric", "chilli_powder", "cumin", "oil", "salt"],time:"45 minutes",description:"A simplified one-pot version of Gujarat's winter vegetable special, in a coconut and coriander masala.",ingredients:["2 potatoes, cut into chunks", "1 small aubergine, cut into chunks", "1 raw banana (plantain), peeled and cut into chunks", "75 g green peas", "50 g grated coconut", "2 green chillies", "1 tsp ginger", "20 g coriander leaves, chopped", "1 tsp coriander powder", "½ tsp turmeric", "1 tsp chilli powder", "1 tsp cumin seeds", "2 tbsp oil", "100 ml water", "Salt to taste"],steps:["Grind the green chillies and ginger to a paste. Mix it with the coconut, coriander leaves, coriander powder, turmeric, chilli powder and salt into a coarse masala.", "Heat the oil, add the cumin seeds and then the potatoes, banana, aubergine and peas. Stir for 3 minutes.", "Add the masala and the water, mix gently, cover and cook on low heat for 20–25 minutes, stirring carefully now and then, until all the vegetables are tender.", "Check the salt and serve with roti or puri."]},
    {name:"Aloo Posto",region:"Bengali",group:"East India",main:["potato", "poppy_seeds"],extras:["green_chilli", "turmeric", "oil", "salt"],time:"30 minutes",description:"Potatoes in a creamy poppy seed paste, a Bengali classic.",ingredients:["3 potatoes, peeled and cubed", "3 tbsp poppy seeds (posto), soaked for 15 minutes", "2 green chillies", "¼ tsp turmeric", "1½ tbsp mustard oil or any cooking oil", "½ tsp nigella seeds (optional)", "100 ml water", "Salt to taste"],steps:["Grind the soaked poppy seeds with the green chillies and a splash of water into a smooth paste.", "Heat the oil, add the nigella seeds, then the potatoes with the turmeric and salt. Cook for 5 minutes until lightly golden at the edges.", "Add the poppy seed paste and the water. Mix well, cover and cook on low heat for 10–12 minutes until the potatoes are tender.", "Uncover and cook until the sauce is thick and clings to the potatoes. Serve with plain rice."]},
    {name:"Shukto",region:"Bengali",group:"East India",main:["potato", "aubergine", "beans"],extras:["raw_banana", "milk", "mustard_seeds", "ginger", "cumin", "oil", "salt", "turmeric"],time:"40 minutes",description:"A mildly sweet Bengali mixed vegetable stew in a light milk and mustard sauce.",ingredients:["1 potato, cut into batons", "1 raw banana (plantain), peeled and cut into batons", "1 small aubergine, cut into batons", "100 g green beans, cut into short pieces", "1 tsp ginger paste", "1 tsp mustard seeds, ground to a paste with a little water", "½ tsp cumin seeds", "200 ml milk", "200 ml water", "¼ tsp turmeric", "1 tbsp oil or ghee", "1 tsp sugar (optional)", "Salt to taste"],steps:["Heat the oil, add the cumin seeds and the ginger paste and stir for 30 seconds.", "Add the potato, banana, aubergine and beans with the turmeric, salt and water. Cover and cook for 12–15 minutes until the vegetables are tender.", "Stir in the mustard paste, then the milk and the sugar if using. Simmer gently for 3–4 minutes. Do not boil hard, or the milk may split.", "Serve warm with rice."]},
    {name:"Dalma",region:"Odia",group:"East India",main:["lentils", "pumpkin", "potato"],extras:["raw_banana", "aubergine", "coconut", "ginger", "cumin", "red_chilli", "turmeric", "ghee", "salt"],time:"45 minutes",description:"Odisha's lentils cooked with vegetables and finished with a cumin and chilli tempering.",ingredients:["100 g toor dal, rinsed", "150 g pumpkin, cubed", "1 potato, cubed", "1 raw banana, peeled and cubed (optional)", "1 small aubergine, cubed (optional)", "¼ tsp turmeric", "1 tsp ginger, grated", "2 tbsp grated coconut", "1 tsp cumin seeds", "1 dried red chilli", "1 tbsp ghee or oil", "700 ml water", "Salt to taste"],steps:["Cook the dal with the turmeric and half the water until soft: 3 whistles in a pressure cooker, or 25–30 minutes in a covered pan.", "Add the vegetables, the remaining water and salt and simmer for 12–15 minutes until they are tender. Mash lightly if you like.", "Heat the ghee, add the cumin seeds, dried red chilli and ginger and fry until fragrant, then pour over the dalma.", "Stir in the coconut and serve with rice."]},
    {name:"Khichuri",region:"Bengali",group:"East India",main:["rice", "lentils", "cauliflower"],extras:["potato", "peas", "ginger", "green_chilli", "cumin", "turmeric", "ghee", "salt"],time:"45 minutes",description:"Bengali-style rice and moong dal cooked with vegetables and ghee.",ingredients:["100 g rice", "60 g moong dal", "150 g cauliflower florets", "1 potato, cubed", "50 g peas", "1 tsp ginger, grated", "1 tsp cumin seeds", "2 green chillies, slit", "½ tsp turmeric", "1 tbsp ghee", "700 ml water", "Salt to taste"],steps:["Dry-roast the moong dal in a pan for 2 minutes until fragrant. Wash it with the rice and drain.", "Heat the ghee, add the cumin seeds and green chillies, then the ginger, cauliflower, potato and peas. Stir for 3 minutes.", "Add the rice and dal, the turmeric and salt and stir for 1 minute.", "Add the water, bring to a boil, then cover and cook on low heat for 20–25 minutes until soft and porridge-like. Add a splash of hot water if it gets too thick.", "Serve hot with a spoon of ghee, papad or fried aubergine."]},
    {name:"Onion Pakora",region:"Pan-Indian",group:"Across India",party:true,main:["onion", "gram_flour"],extras:["green_chilli", "curry_leaves", "cumin", "turmeric", "chilli_powder", "coriander", "oil", "salt"],time:"30 minutes",description:"Crisp, golden onion fritters in a spiced gram flour coating.",ingredients:["2 large onions, thinly sliced", "100 g gram flour (besan)", "1 green chilli, chopped (optional)", "1 tsp cumin seeds", "½ tsp chilli powder", "¼ tsp turmeric", "A few curry leaves, chopped (optional)", "2–3 tbsp water", "Oil for deep-frying", "Salt to taste"],steps:["Toss the onions with a little salt and leave for 5 minutes so they release some moisture.", "Add the gram flour, green chilli, cumin, chilli powder, turmeric and curry leaves. Mix with your hands, adding water a spoonful at a time, until the onions are coated in a thick batter. It should not be runny.", "Heat the oil on medium heat. A drop of batter should rise steadily to the top.", "Drop in small clumps and fry for 4–5 minutes, turning, until golden and crisp. Do not crowd the pan.", "Drain on paper and serve hot with chutney or ketchup."]},
    {name:"Egg Curry",region:"Pan-Indian",group:"Across India",party:true,main:["egg", "onion", "tomato"],extras:["ginger", "garlic", "green_chilli", "coriander", "turmeric", "chilli_powder", "coriander_powder", "garam_masala", "oil", "salt"],time:"30 minutes",description:"Boiled eggs in a simple onion and tomato gravy.",ingredients:["4 eggs, hard-boiled and peeled", "2 onions, finely chopped", "2 tomatoes, chopped", "1 tsp ginger-garlic paste", "½ tsp turmeric", "1 tsp chilli powder", "1 tsp coriander powder", "½ tsp garam masala", "2 tbsp oil", "200 ml water", "Coriander leaves (optional)", "Salt to taste"],steps:["Boil the eggs for 9–10 minutes, cool and peel them. Make 2 shallow slits in each so the masala can enter.", "Heat the oil and cook the onions until golden, about 8 minutes. Add the ginger-garlic paste and cook for 1 minute.", "Add the tomatoes, turmeric, chilli powder, coriander powder and salt. Cook for 6–8 minutes until soft and the oil separates.", "Add the water and simmer for 5 minutes. Add the eggs and simmer gently for 5 minutes more.", "Add the garam masala and coriander and serve with rice or roti."]},
    {name:"Masala Omelette Sandwich",region:"Indian street style",group:"Across India",main:["bread", "egg", "onion"],extras:["tomato", "green_chilli", "coriander", "black_pepper", "ghee", "oil", "salt"],time:"15 minutes",description:"A toasted bread sandwich with a spiced onion and egg omelette.",ingredients:["4 slices bread", "2 eggs", "½ onion, finely chopped", "½ tomato, finely chopped (optional)", "1 green chilli, finely chopped (optional)", "Coriander leaves (optional)", "1 tbsp butter or oil", "Salt and pepper"],steps:["Beat the eggs with the onion, tomato, green chilli, coriander, salt and pepper.", "Heat half the butter in a non-stick pan, pour in the egg mixture and spread it to about the size of a slice of bread. Cook until set, flipping once.", "Fold or cut the omelette to fit the bread.", "Toast the bread slices in the remaining butter until golden. Fill with the omelette, cut diagonally and serve hot with ketchup or green chutney."]},
    {name:"Tomato Soup",region:"Indian-style",group:"Across India",party:true,main:["tomato", "onion"],extras:["carrot", "garlic", "black_pepper", "ghee", "salt", "bread"],time:"30 minutes",description:"A smooth, comforting tomato soup, lightly spiced with pepper.",ingredients:["4 tomatoes, chopped", "1 onion, chopped", "1 carrot, chopped (optional)", "2 garlic cloves", "1 tbsp butter or oil", "500 ml water", "½ tsp black pepper, crushed", "1 tsp sugar (optional)", "Salt to taste"],steps:["Heat the butter, add the onion and garlic and cook until soft, about 4 minutes.", "Add the carrot and tomatoes and cook for 5 minutes.", "Add the water and salt, bring to a boil and simmer for 15–20 minutes until everything is soft.", "Let it cool for a few minutes, then blend until smooth. Fill the blender only halfway and hold the lid down, because hot liquid expands.", "Return to the pan, add the pepper, and the sugar if the soup tastes too sharp. Reheat and serve with toasted bread."]},
    {name:"Rava Dosa",region:"Tamil Nadu",group:"South India",main:["rava", "curd"],extras:["onion", "green_chilli", "cumin", "black_pepper", "curry_leaves", "coriander", "oil", "salt"],time:"25 minutes",description:"Thin, crisp, lacy dosa made from semolina with no fermenting.",ingredients:["100 g rava (semolina)", "2 tbsp rice flour or wheat flour", "100 g curd", "300 ml water", "1 small onion, finely chopped", "1 green chilli, finely chopped", "½ tsp cumin seeds", "½ tsp black pepper, coarsely crushed", "A few curry leaves, chopped", "Fresh coriander, chopped", "Oil for cooking", "Salt to taste"],steps:["Mix the rava, flour, curd and salt with the water into a thin, runny batter. Rest for 10 minutes.", "Stir in the onion, green chilli, cumin, pepper, curry leaves and coriander. The batter should be as thin as buttermilk; add a little water if needed.", "Heat a flat pan well and rub it with a little oil. Stir the batter before every dosa, because the rava settles.", "Pour the batter from a height, starting at the edges and spiralling in, so that it forms a lacy net. Do not spread it.", "Drizzle a little oil around the edges and cook on medium heat for 2–3 minutes until crisp and golden. Fold and serve with chutney."]},
    {name:"Chicken Pepper Fry",region:"Tamil Nadu",group:"South India",main:["chicken", "onion", "black_pepper"],extras:["ginger", "garlic", "curry_leaves", "turmeric", "chilli_powder", "coriander_powder", "oil", "salt"],time:"40 minutes",description:"Dry, peppery chicken fried with onions and curry leaves.",ingredients:["300 g chicken pieces", "2 onions, thinly sliced", "1 tbsp ginger-garlic paste", "1 tsp black pepper, coarsely crushed", "½ tsp chilli powder", "½ tsp coriander powder", "¼ tsp turmeric", "A few curry leaves", "2 tbsp oil", "Salt to taste"],steps:["Mix the chicken with the ginger-garlic paste, turmeric, chilli powder, half the pepper and salt. Leave for 15 minutes.", "Heat the oil, add the curry leaves and the onions and cook for about 8 minutes until golden.", "Add the chicken and cook on medium heat for 10 minutes, stirring now and then.", "Add the coriander powder and 3 tablespoons of water, cover and cook for 8–10 minutes until the chicken is tender.", "Uncover and cook on high heat for 4–5 minutes until dry, stirring. Add the rest of the pepper at the end and check that the chicken is cooked through."]},
    {name:"Fish Fry (Meen Varuval)",region:"Tamil Nadu",group:"South India",main:["fish"],extras:["chilli_powder", "turmeric", "coriander_powder", "ginger", "garlic", "lemon", "curry_leaves", "oil", "salt"],time:"25 minutes",description:"Fish steaks rubbed with spices and shallow-fried until crisp outside.",ingredients:["2 fish steaks or fillets (about 250 g)", "1 tsp chilli powder", "½ tsp turmeric", "½ tsp coriander powder", "1 tsp ginger-garlic paste", "Juice of ½ lemon", "A few curry leaves", "3 tbsp oil", "Salt to taste"],steps:["Wash the fish well and pat it dry with a cloth or paper.", "Mix the chilli powder, turmeric, coriander powder, ginger-garlic paste, lemon juice and salt into a thick paste with a spoon of water. Coat the fish and leave for 15 minutes.", "Heat the oil in a flat pan on medium heat and add the curry leaves.", "Lay the fish in the pan and fry for 4–5 minutes. Turn once, gently, and fry the other side for 4 minutes until golden and cooked through.", "Drain on paper and serve with rice, rasam or lemon wedges."]},
    {name:"Drumstick Sambar",region:"Tamil Nadu",group:"South India",party:true,main:["toor_dal", "drumstick", "tamarind"],extras:["onion", "tomato", "sambar_powder", "turmeric", "mustard_seeds", "curry_leaves", "asafoetida", "red_chilli", "oil", "coriander", "salt"],time:"40 minutes",description:"Sambar with drumstick pieces, the classic for idli, dosa and rice.",ingredients:["100 g toor dal, rinsed", "1 drumstick, cut into 5 cm pieces", "1 onion, chopped", "1 tomato, chopped", "10 g tamarind", "1 tbsp sambar powder", "¼ tsp turmeric", "500 ml water", "1 tbsp oil", "½ tsp mustard seeds", "A pinch of asafoetida", "A few curry leaves", "1 dried red chilli", "Fresh coriander, chopped", "Salt to taste"],steps:["Soak the tamarind in ½ cup of hot water for 10 minutes, squeeze it and keep the juice.", "Cook the dal with the water and turmeric until completely soft: 3 whistles in a pressure cooker, or 25–30 minutes in a covered pan. Mash it.", "In another pot add the drumstick, onion and tomato with the tamarind juice, sambar powder and salt. Simmer for 10–12 minutes until the drumstick is tender.", "Add the mashed dal, mix and simmer for 5 minutes. Add water if it is too thick.", "Heat the oil and add the mustard seeds, asafoetida, red chilli and curry leaves. Pour over the sambar, add coriander and serve."]},
    {name:"Keerai Masiyal",region:"Tamil Nadu",group:"South India",main:["spinach", "lentils"],extras:["garlic", "green_chilli", "cumin", "mustard_seeds", "red_chilli", "oil", "salt"],time:"25 minutes",description:"Mashed greens cooked with dal, a soft and healthy rice side.",ingredients:["200 g spinach (or any greens), washed", "50 g toor dal or moong dal, rinsed", "2 garlic cloves, chopped", "1 green chilli, slit", "½ tsp cumin seeds", "200 ml water", "1 tbsp oil", "½ tsp mustard seeds", "1 dried red chilli", "Salt to taste"],steps:["Cook the dal with the water until soft: 2 whistles in a pressure cooker, or about 20 minutes in a pan.", "Add the spinach, green chilli and garlic to the dal and cook for 4–5 minutes until the leaves wilt. Do not overcook or the colour will fade.", "Mash roughly with a masher or ladle and add salt.", "Heat the oil, add the mustard seeds, cumin and red chilli, and pour the tempering over the masiyal. Serve with hot rice and ghee."]},
    {name:"Peanut Chutney",region:"Tamil Nadu",group:"South India",party:true,main:["peanuts", "red_chilli"],extras:["garlic", "tamarind", "oil", "salt", "mustard_seeds", "curry_leaves"],time:"15 minutes",description:"A nutty, spicy chutney for idli and dosa. Takes only a few ingredients.",ingredients:["50 g peanuts", "3 dried red chillies", "2 garlic cloves", "5 g tamarind", "½ tsp oil", "100 ml water", "½ tsp mustard seeds, for the tempering", "A few curry leaves", "Salt to taste"],steps:["Dry-roast the peanuts on low heat for 5 minutes until golden and fragrant. Rub off the skins if you like.", "Warm the oil, fry the red chillies and garlic for 1 minute.", "Grind the peanuts, chillies, garlic, tamarind and salt with the water into a smooth or slightly coarse chutney.", "Heat a little oil, add the mustard seeds and curry leaves and pour over the chutney. Serve with idli or dosa."]},
    {name:"Coconut Rice",region:"Tamil Nadu",group:"South India",party:true,main:["rice", "coconut"],extras:["mustard_seeds", "urad_dal", "green_chilli", "cashews", "curry_leaves", "ghee", "oil", "salt"],time:"30 minutes",description:"Fluffy rice tossed with fresh coconut and a light tempering.",ingredients:["150 g rice", "50 g fresh grated coconut", "1 tbsp ghee or oil", "½ tsp mustard seeds", "1 tsp urad dal", "1 green chilli, slit", "10 cashews", "A few curry leaves", "300 ml water", "Salt to taste"],steps:["Rinse the rice and cook it with the water and salt until soft and each grain is separate. Spread it out on a plate to cool for 10 minutes.", "Heat the ghee or oil. Add the mustard seeds and urad dal and fry until golden.", "Add the cashews, green chilli and curry leaves and fry for 1 minute.", "Add the coconut and stir for 2 minutes on low heat. Do not brown it.", "Add the rice and salt, and mix gently for 2 minutes until heated through."]},
    {name:"Tamarind Rice (Puliyodarai)",region:"Tamil Nadu",group:"South India",party:true,main:["rice", "tamarind"],extras:["peanuts", "mustard_seeds", "urad_dal", "red_chilli", "curry_leaves", "turmeric", "asafoetida", "oil", "salt"],time:"35 minutes",description:"Tangy, spiced temple-style rice that keeps well, good for travel.",ingredients:["150 g rice", "20 g tamarind", "2 tbsp peanuts", "1 tbsp oil", "½ tsp mustard seeds", "1 tbsp urad dal", "3 dried red chillies", "A few curry leaves", "¼ tsp turmeric", "A pinch of asafoetida", "200 ml water", "Salt to taste"],steps:["Cook the rice until each grain is separate, spread it out and mix in a spoon of oil to stop it sticking.", "Soak the tamarind in hot water for 10 minutes, squeeze it and keep the thick juice (about 100 ml).", "Heat the oil, fry the peanuts until golden, then add the mustard seeds, urad dal, red chillies, asafoetida and curry leaves.", "Add the tamarind juice, turmeric and salt and simmer for 8–10 minutes until it turns into a thick paste and the oil separates.", "Mix this paste into the rice gently. Leave to rest for 15 minutes so the rice absorbs the flavour."]},
    {name:"Aloo Matar",region:"Punjabi",group:"North India",party:true,main:["potato", "peas", "tomato", "onion"],extras:["ginger", "garlic", "cumin", "turmeric", "chilli_powder", "coriander_powder", "garam_masala", "coriander", "oil", "salt"],time:"35 minutes",description:"Potatoes and green peas in a simple tomato gravy.",ingredients:["2 potatoes, peeled and cubed", "100 g green peas", "1 onion, finely chopped", "2 tomatoes, chopped", "1 tsp ginger-garlic paste", "½ tsp cumin seeds", "½ tsp turmeric", "1 tsp chilli powder", "1 tsp coriander powder", "½ tsp garam masala", "2 tbsp oil", "200 ml water", "Fresh coriander, chopped", "Salt to taste"],steps:["Heat the oil, add the cumin seeds and, when they sizzle, the onion. Cook for 6–7 minutes until golden.", "Add the ginger-garlic paste and cook for 1 minute, then the tomatoes. Cook for 5 minutes until soft and oily.", "Add the turmeric, chilli powder, coriander powder and salt and cook for 1 minute.", "Add the potatoes, peas and water. Cover and simmer for 15 minutes until the potatoes are soft.", "Add the garam masala, mash a few pieces of potato to thicken the gravy, and finish with coriander."]},
    {name:"Paneer Butter Masala",region:"Punjabi",group:"North India",party:true,main:["paneer", "tomato", "onion"],extras:["cashews", "ginger", "garlic", "milk", "chilli_powder", "garam_masala", "ghee", "oil", "salt"],time:"35 minutes",description:"Soft paneer in a rich, mild, creamy tomato gravy.",ingredients:["200 g paneer, cubed", "3 tomatoes, chopped", "1 onion, chopped", "10 cashews", "1 tsp ginger-garlic paste", "1 tsp chilli powder", "½ tsp garam masala", "100 ml milk", "1 tbsp butter or ghee", "1 tbsp oil", "½ tsp sugar", "Salt to taste"],steps:["Boil the tomatoes, onion and cashews with 150 ml of water for 10 minutes until soft. Cool slightly and blend into a smooth paste.", "Heat the butter or ghee and oil in a pan, add the ginger-garlic paste and cook for 30 seconds.", "Add the tomato paste, chilli powder and salt and cook for 8 minutes on medium heat, stirring, until the raw smell goes.", "Pour in the milk, add the sugar and garam masala and simmer for 3 minutes.", "Add the paneer, simmer for 3 minutes without stirring hard, and serve with roti or naan."]},
    {name:"North Indian Chicken Curry",region:"Punjabi",group:"North India",party:true,main:["chicken", "onion", "tomato"],extras:["ginger", "garlic", "curd", "turmeric", "chilli_powder", "coriander_powder", "garam_masala", "coriander", "oil", "salt"],time:"50 minutes",description:"Home-style chicken in a thick onion-tomato masala.",ingredients:["400 g chicken pieces", "2 onions, finely chopped", "2 tomatoes, chopped", "2 tbsp curd", "1 tbsp ginger-garlic paste", "1 tsp chilli powder", "1 tsp coriander powder", "½ tsp turmeric", "1 tsp garam masala", "3 tbsp oil", "200 ml water", "Fresh coriander, chopped", "Salt to taste"],steps:["Mix the chicken with the curd, half the ginger-garlic paste, turmeric and salt and rest it for 15 minutes.", "Heat the oil and cook the onions for 10 minutes until deep golden brown.", "Add the rest of the ginger-garlic paste for 1 minute, then the tomatoes, chilli powder and coriander powder. Cook for 8 minutes until the oil separates.", "Add the chicken and cook on high heat for 5 minutes, then add the water, cover and simmer for 20 minutes until tender.", "Add the garam masala and coriander, check that the chicken is cooked through, and serve with roti or rice."]},
    {name:"Poori",region:"North Indian",group:"North India",main:["wheat_flour"],extras:["oil", "salt"],time:"30 minutes",description:"Puffed, golden fried bread, perfect with aloo masala or chana.",ingredients:["200 g wheat flour (atta)", "1 tbsp oil, for the dough", "100 ml water, as needed", "Oil for deep-frying", "Salt to taste"],steps:["Mix the flour, salt and 1 tbsp of oil, then add water a little at a time to make a stiff dough, firmer than for chapati. Knead for 5 minutes and rest for 15 minutes.", "Divide into small balls and roll each into a round about 10 cm wide and not too thin. Use a little oil, not dry flour, to roll.", "Heat the oil for deep-frying until a small piece of dough rises at once.", "Slide in one poori and press it gently with a spoon so that it puffs. Fry 20 seconds, flip and fry 20 seconds more until golden.", "Drain on paper and serve hot."]},
    {name:"Methi Aloo",region:"North Indian",group:"North India",main:["potato", "fenugreek"],extras:["onion", "garlic", "green_chilli", "cumin", "turmeric", "chilli_powder", "oil", "salt"],time:"30 minutes",description:"Potatoes with fresh fenugreek leaves, slightly bitter and very fragrant.",ingredients:["2 potatoes, cubed", "100 g fresh methi (fenugreek) leaves, chopped", "1 onion, chopped", "2 garlic cloves, chopped", "1 green chilli, chopped", "½ tsp cumin seeds", "½ tsp turmeric", "½ tsp chilli powder", "2 tbsp oil", "Salt to taste"],steps:["Wash the methi leaves well, chop them and sprinkle with a little salt. Leave for 5 minutes, then squeeze out the water to reduce the bitterness.", "Heat the oil, add the cumin and garlic, then the onion and green chilli. Cook until the onion is soft.", "Add the potatoes, turmeric, chilli powder and salt. Mix, cover and cook for 10 minutes on low heat, stirring now and then.", "Add the methi, mix and cook uncovered for 5–6 minutes until the potatoes are tender and everything is dry."]},
    {name:"Kaddu ki Sabzi",region:"North Indian",group:"North India",main:["pumpkin"],extras:["fenugreek", "mustard_seeds", "green_chilli", "ginger", "turmeric", "chilli_powder", "jaggery", "oil", "salt"],time:"30 minutes",description:"Sweet-and-tangy pumpkin, the dish served with poori at weddings.",ingredients:["300 g pumpkin, peeled and cubed", "½ tsp fenugreek seeds", "1 green chilli, chopped", "1 tsp ginger, grated", "½ tsp turmeric", "½ tsp chilli powder", "1 tsp jaggery or sugar", "1 tbsp oil", "100 ml water", "Salt to taste"],steps:["Heat the oil and add the fenugreek seeds, letting them sizzle for 10 seconds.", "Add the green chilli and ginger and fry for 30 seconds.", "Add the pumpkin, turmeric, chilli powder and salt, and mix well.", "Add the water, cover and cook for 12–15 minutes until the pumpkin is soft.", "Mash a little with the back of the spoon, add the jaggery and cook uncovered for 3 minutes until thick."]},
    {name:"Pithla",region:"Maharashtrian",group:"West India",main:["gram_flour", "onion"],extras:["green_chilli", "garlic", "mustard_seeds", "cumin", "turmeric", "curry_leaves", "coriander", "oil", "salt"],time:"20 minutes",description:"A thick, spicy gram-flour curry, quick and filling with bhakri or rice.",ingredients:["80 g gram flour (besan)", "1 onion, chopped", "2 green chillies, chopped", "3 garlic cloves, chopped", "½ tsp mustard seeds", "½ tsp cumin seeds", "¼ tsp turmeric", "A few curry leaves", "300 ml water", "2 tbsp oil", "Fresh coriander, chopped", "Salt to taste"],steps:["Whisk the gram flour with the water and salt until there are no lumps.", "Heat the oil, add the mustard seeds and cumin, then the curry leaves, garlic and green chillies.", "Add the onion and turmeric and cook for 4–5 minutes until soft.", "Lower the heat and slowly pour in the gram flour mixture, stirring all the time so lumps do not form.", "Cook for 6–8 minutes, stirring, until it thickens like a soft porridge. Add coriander and serve hot."]},
    {name:"Gujarati Dal",region:"Gujarati",group:"West India",party:true,main:["toor_dal", "tomato"],extras:["jaggery", "tamarind", "peanuts", "mustard_seeds", "cumin", "curry_leaves", "green_chilli", "turmeric", "ghee", "coriander", "salt"],time:"35 minutes",description:"A thin, sweet-and-sour dal flavoured with jaggery and a ghee tempering.",ingredients:["100 g toor dal, rinsed", "1 tomato, chopped", "1 tbsp peanuts", "10 g tamarind", "1 tbsp jaggery", "¼ tsp turmeric", "500 ml water", "1 tbsp ghee", "½ tsp mustard seeds", "½ tsp cumin seeds", "1 green chilli, slit", "A few curry leaves", "Fresh coriander, chopped", "Salt to taste"],steps:["Cook the dal with the water, turmeric and tomato until completely soft: 3 whistles in a pressure cooker or about 30 minutes in a pan. Whisk until smooth.", "Soak the tamarind in a little hot water, squeeze and add the juice to the dal with the peanuts, jaggery and salt.", "Simmer for 10 minutes. The dal should be thin and pourable; add hot water if needed.", "Heat the ghee, add the mustard seeds, cumin, green chilli and curry leaves, and pour over the dal.", "Add coriander and serve with rice."]},
    {name:"Batata Bhaji",region:"Maharashtrian",group:"West India",party:true,main:["potato", "onion"],extras:["green_chilli", "mustard_seeds", "curry_leaves", "turmeric", "ginger", "coriander", "lemon", "oil", "salt"],time:"30 minutes",description:"Soft, mildly spiced potato filling that goes with poori.",ingredients:["3 potatoes, boiled, peeled and roughly mashed", "1 onion, thinly sliced", "1 green chilli, chopped", "1 tsp ginger, grated", "½ tsp mustard seeds", "A few curry leaves", "½ tsp turmeric", "Juice of ½ lemon", "2 tbsp oil", "100 ml water", "Fresh coriander, chopped", "Salt to taste"],steps:["Boil the potatoes until tender, cool them, peel and break into rough chunks.", "Heat the oil, add the mustard seeds and curry leaves, then the green chilli and ginger.", "Add the onion and turmeric and cook for 5 minutes until soft but not brown.", "Add the potatoes, salt and water, mix gently and simmer for 5 minutes.", "Switch off the heat, add the lemon juice and coriander, and serve with poori."]},
    {name:"Thalipeeth",region:"Maharashtrian",group:"West India",main:["wheat_flour", "onion", "gram_flour"],extras:["coriander", "green_chilli", "cumin", "turmeric", "chilli_powder", "curd", "oil", "salt"],time:"30 minutes",description:"Multi-flour spiced flatbread, a filling Maharashtrian breakfast.",ingredients:["100 g wheat flour", "50 g gram flour", "1 onion, finely chopped", "1 green chilli, finely chopped", "Fresh coriander, finely chopped", "½ tsp cumin seeds", "½ tsp chilli powder", "¼ tsp turmeric", "100 ml water, as needed", "Oil for cooking", "Salt to taste"],steps:["Mix both flours with the onion, green chilli, coriander, cumin, chilli powder, turmeric and salt.", "Add water a little at a time and make a soft dough. Do not knead for long.", "Wet your hands, press a ball of dough on a wet cloth or oiled plastic into a thin round and poke a hole in the middle.", "Cook on a hot, oiled pan for 3 minutes, drizzle oil in the hole and around the edges, turn and cook for 2–3 minutes until crisp with brown spots.", "Serve hot with curd or butter."]},
    {name:"Kothimbir Vadi",region:"Maharashtrian",group:"West India",party:true,main:["coriander", "gram_flour"],extras:["green_chilli", "ginger", "garlic", "cumin", "turmeric", "chilli_powder", "oil", "salt"],time:"35 minutes",description:"Steamed, then shallow-fried coriander and gram-flour squares, a favourite snack.",ingredients:["100 g fresh coriander, finely chopped", "100 g gram flour", "2 tbsp wheat flour", "1 green chilli, chopped", "1 tsp ginger-garlic paste", "½ tsp cumin seeds", "½ tsp chilli powder", "¼ tsp turmeric", "60 ml water, as needed", "3 tbsp oil, for frying", "Salt to taste"],steps:["Mix the coriander, gram flour, wheat flour, chilli, ginger-garlic, cumin, chilli powder, turmeric and salt.", "Add a little water to make a thick, firm dough.", "Shape into a flat log and steam in a steamer or a covered pot with water for 15–20 minutes, until a knife comes out clean.", "Cool completely, then cut into slices about 1 cm thick.", "Shallow-fry the pieces in a little oil on both sides until golden and crisp. Serve with chutney."]},
    {name:"Begun Bhaja",region:"Bengali",group:"East India",main:["aubergine"],extras:["turmeric", "chilli_powder", "oil", "salt"],time:"20 minutes",description:"Crisp fried aubergine slices, the favourite side with dal and rice.",ingredients:["1 large aubergine, cut into 1 cm slices", "½ tsp turmeric", "½ tsp chilli powder", "2 tbsp rice flour or gram flour", "4 tbsp oil, for frying", "Salt to taste"],steps:["Cut the aubergine into round slices about 1 cm thick.", "Rub the slices with the turmeric, chilli powder, salt and flour on both sides and leave for 5 minutes.", "Heat the oil in a flat pan on medium heat.", "Fry the slices in batches for 3–4 minutes on each side until crisp and golden brown.", "Drain on paper and serve hot with dal and rice."]},
    {name:"Cholar Dal",region:"Bengali",group:"East India",party:true,main:["chana_dal", "coconut"],extras:["ginger", "green_chilli", "cumin", "turmeric", "red_chilli", "ghee", "jaggery", "salt"],time:"45 minutes",description:"Bengal gram dal with coconut, lightly sweet, served with luchi or rice.",ingredients:["100 g chana dal, rinsed", "30 g coconut, sliced into small pieces", "1 tsp ginger, grated", "1 green chilli, slit", "¼ tsp turmeric", "1 tsp jaggery or sugar", "500 ml water", "1 tbsp ghee", "½ tsp cumin seeds", "1 dried red chilli", "Salt to taste"],steps:["Soak the dal for 30 minutes if you have time, then drain.", "Cook the dal with the water, turmeric and salt until soft but still holding its shape: 3 whistles in a pressure cooker, or 30–40 minutes in a pan.", "Heat half the ghee, fry the coconut pieces until golden and keep them aside.", "In the same pan add the cumin, red chilli, ginger and green chilli, then the cooked dal. Add the jaggery and simmer for 5 minutes.", "Top with the fried coconut and the remaining ghee, and serve with rice."]},
    {name:"Mixed Vegetable Chorchori",region:"Bengali",group:"East India",main:["potato", "cauliflower", "beans"],extras:["pumpkin", "aubergine", "mustard_seeds", "green_chilli", "ginger", "turmeric", "oil", "salt"],time:"30 minutes",description:"A dry, lightly spiced mix of whatever vegetables are in the kitchen.",ingredients:["1 potato, cubed", "100 g cauliflower florets", "50 g beans, chopped", "100 g pumpkin, cubed", "½ tsp mustard seeds", "1 green chilli, slit", "1 tsp ginger, grated", "½ tsp turmeric", "2 tbsp oil", "100 ml water", "Salt to taste"],steps:["Cut all the vegetables into similar-sized pieces so they cook evenly.", "Heat the oil, add the mustard seeds and, when they pop, the green chilli and ginger.", "Add the potato first with the turmeric and salt and fry for 3 minutes.", "Add the cauliflower, beans and pumpkin with the water. Cover and cook for 12–15 minutes, stirring now and then.", "Uncover and cook until the water has dried and the vegetables are tender. Serve with rice and dal."]},
    {name:"Masala Chaas (Spiced Buttermilk)",region:"Pan-Indian",group:"Across India",party:true,main:["curd"],extras:["mint", "coriander", "green_chilli", "ginger", "cumin", "salt"],time:"10 minutes",description:"Cooling spiced buttermilk, perfect for hot days and heavy meals.",ingredients:["250 g curd", "300 ml cold water", "½ tsp roasted cumin powder", "1 small green chilli, chopped", "1 tsp ginger, grated", "A few mint leaves", "Fresh coriander, chopped", "Salt to taste"],steps:["Whisk the curd with the water until completely smooth.", "Add the cumin powder, green chilli, ginger, salt and the chopped mint and coriander.", "Whisk again or blend for 20 seconds, chill and serve in glasses."]},
    {name:"Veg Cutlet",region:"Pan-Indian",group:"Across India",party:true,main:["potato", "carrot", "beans"],extras:["peas", "bread", "onion", "green_chilli", "ginger", "garam_masala", "chilli_powder", "oil", "salt"],time:"40 minutes",description:"Crisp vegetable patties, a good snack with tea or sauce.",ingredients:["2 potatoes, boiled and mashed", "1 carrot, grated", "50 g beans, finely chopped", "50 g green peas", "1 small onion, finely chopped", "1 green chilli, finely chopped", "1 tsp ginger, grated", "½ tsp chilli powder", "½ tsp garam masala", "3 slices bread, crumbed", "3 tbsp oil for shallow-frying", "Salt to taste"],steps:["Boil the carrot, beans and peas for 5 minutes until just soft and drain well. Boil the potatoes and mash them.", "Mix everything with the onion, green chilli, ginger, chilli powder, garam masala, salt and one slice of crumbed bread to bind it.", "Shape into small round or oval patties and coat each in the remaining bread crumbs.", "Shallow-fry on medium heat for 3–4 minutes on each side until golden and crisp. Serve hot."]},
    {name:"Vegetable Sandwich",region:"Pan-Indian",group:"Across India",main:["bread", "cucumber", "tomato"],extras:["onion", "potato", "green_chilli", "mint", "coriander", "black_pepper", "salt", "ghee"],time:"10 minutes",description:"Cool, crunchy sandwich with cucumber, tomato and a mint-green-chilli spread.",ingredients:["4 slices bread", "1 cucumber, thinly sliced", "1 tomato, thinly sliced", "1 small onion, thinly sliced", "1 boiled potato, sliced (optional)", "1 tbsp butter or ghee", "20 g mint and coriander leaves", "1 green chilli", "½ tsp black pepper", "Salt to taste"],steps:["Grind the mint, coriander and green chilli with a spoon of water and a pinch of salt into a thick green chutney.", "Butter the slices of bread on one side and spread the chutney on two of them.", "Layer on the cucumber, tomato, onion and potato. Sprinkle salt and pepper.", "Cover with the other slices, press lightly and cut into triangles. For a toasted version, cook in a pan or sandwich maker for 2–3 minutes per side."]},
    {name:"Kerala Fish Curry (Meen Curry)",region:"Kerala",group:"South India",main:["fish", "tamarind", "coconut"],extras:["ginger", "garlic", "green_chilli", "curry_leaves", "chilli_powder", "turmeric", "fenugreek", "mustard_seeds", "oil", "salt"],time:"35 minutes",description:"Fish simmered in a red, tangy gravy of coconut and tamarind.",ingredients:["250 g fish steaks (such as seer, mackerel or any firm fish)", "3 tbsp grated coconut or 100 ml thick coconut milk", "1 small ball of tamarind (about 10 g), soaked in 100 ml warm water", "1 tsp ginger, finely chopped", "3 garlic cloves, chopped", "2 green chillies, slit", "1½ tsp chilli powder", "½ tsp turmeric", "¼ tsp fenugreek seeds", "½ tsp mustard seeds", "A few curry leaves", "2 tbsp oil (coconut oil is traditional)", "Salt to taste"],steps:["Grind the coconut with the chilli powder, turmeric and a few spoons of water into a smooth paste. If you use coconut milk, simply stir the spices into it.", "Heat the oil in a clay pot or wide pan. Add the mustard and fenugreek seeds. When the mustard pops, add the ginger, garlic, green chillies and curry leaves and fry for 1 minute.", "Add the ground paste, the tamarind water, 200 ml water and salt. Bring it to a gentle boil and cook for 5 minutes.", "Slide in the fish pieces. Do not stir, but shake the pan gently. Simmer on low heat for 8–10 minutes until the fish is cooked through and the oil floats on top.", "Rest for 15 minutes if you can, because the curry tastes better after standing. Serve with rice."]},
    {name:"Pesarattu (Green Moong Dosa)",region:"Andhra Pradesh",group:"South India",main:["lentils"],extras:["rice", "ginger", "green_chilli", "cumin", "onion", "oil", "salt"],time:"25 minutes",description:"Crisp, protein-rich dosa made from whole green moong, with no fermenting. Needs soaking for 4 hours.",ingredients:["150 g whole green moong (green gram), soaked for 4 hours or overnight", "1 tbsp raw rice, soaked with the moong", "1 cm piece ginger", "1–2 green chillies", "½ tsp cumin seeds", "1 small onion, finely chopped", "Oil for cooking", "Salt to taste"],steps:["Drain the soaked moong and rice. Grind them with the ginger, green chillies, cumin and salt into a smooth, pourable batter, adding water a little at a time.", "The batter should be thicker than a normal dosa batter, like thin pancake batter. Do not ferment it; use it straight away.", "Heat a flat pan on medium heat and rub it with a little oil. Pour a ladle of batter and spread it in a circle, thin but not see-through.", "Sprinkle the chopped onion on top, drizzle a little oil around the edge and cook for 2–3 minutes until the underside is crisp and golden.", "Fold and serve hot with ginger chutney, coconut chutney or sambar."]},
    {name:"Mor Kuzhambu",region:"Tamil Nadu",group:"South India",party:true,main:["curd", "coconut", "pumpkin"],extras:["green_chilli", "cumin", "turmeric", "mustard_seeds", "fenugreek", "curry_leaves", "red_chilli", "oil", "salt"],time:"30 minutes",description:"A mild, tangy yoghurt curry with coconut and soft pumpkin, a comfort food with rice.",ingredients:["250 g sour curd (yoghurt)", "200 g pumpkin, cut into cubes", "4 tbsp grated coconut", "2 green chillies", "½ tsp cumin seeds", "¼ tsp turmeric", "½ tsp mustard seeds", "¼ tsp fenugreek seeds", "1 dried red chilli", "A few curry leaves", "1 tbsp oil", "Salt to taste"],steps:["Cook the pumpkin with the turmeric, salt and 100 ml water for about 8 minutes until soft.", "Grind the coconut, green chillies and cumin with a little water into a smooth paste.", "Whisk the curd until smooth and stir in the coconut paste.", "Lower the heat to the minimum and pour the curd mixture over the pumpkin. Stir gently and warm it for 3–4 minutes. Do not boil, or the curd will split.", "Heat the oil, add the mustard seeds, fenugreek seeds, red chilli and curry leaves and let the mustard pop. Pour over the kuzhambu. Serve with rice."]},
    {name:"Cabbage Thoran",region:"Kerala",group:"South India",main:["cabbage", "coconut"],extras:["mustard_seeds", "curry_leaves", "green_chilli", "turmeric", "red_chilli", "cumin", "oil", "salt"],time:"20 minutes",description:"Finely shredded cabbage stir-fried with fresh coconut and mustard, a Kerala everyday side.",ingredients:["250 g cabbage, finely shredded", "4 tbsp grated coconut", "1 green chilli, chopped", "½ tsp cumin seeds", "¼ tsp turmeric", "½ tsp mustard seeds", "1 dried red chilli", "A few curry leaves", "1 tbsp coconut oil or any oil", "Salt to taste"],steps:["Lightly crush the coconut with the green chilli, cumin and turmeric. Do not make a paste; it should stay crumbly.", "Heat the oil, add the mustard seeds and let them pop. Add the red chilli and curry leaves.", "Add the cabbage and salt and stir for 2 minutes. Cover and cook on low heat for 5 minutes, without water, until just tender.", "Stir in the coconut mixture, cover and cook for 3 minutes. Serve warm with rice and sambar."]},
    {name:"Vangi Bath",region:"Karnataka",group:"South India",party:true,main:["rice", "aubergine"],extras:["onion", "tamarind", "chana_dal", "urad_dal", "peanuts", "mustard_seeds", "curry_leaves", "red_chilli", "coconut", "coriander_powder", "cumin", "turmeric", "oil", "salt"],time:"40 minutes",description:"Karnataka's spiced brinjal rice, with a roasted spice powder and a little tamarind.",ingredients:["150 g rice, cooked and cooled", "250 g small brinjals (aubergines), cut into thin wedges", "1 small onion, chopped", "1 tbsp coconut, grated", "1 tbsp peanuts", "1 tsp chana dal", "1 tsp urad dal", "1 tsp coriander seeds or powder", "½ tsp cumin seeds", "3 dried red chillies", "1 small ball of tamarind, soaked in 3 tbsp warm water", "½ tsp mustard seeds", "A few curry leaves", "¼ tsp turmeric", "3 tbsp oil", "Salt to taste"],steps:["For the spice powder, dry-roast half the chana dal, urad dal, coriander, cumin, red chillies and the coconut for 2–3 minutes until fragrant. Cool and grind to a powder.", "Heat the oil, add the mustard seeds, the remaining dals, the peanuts and the curry leaves. Fry for a minute until golden.", "Add the onion and cook for 3 minutes. Add the brinjals, turmeric and salt and cook, covered, for 8–10 minutes until soft.", "Add the tamarind water and cook for 3 minutes. Stir in the spice powder.", "Add the cooked rice, mix gently and heat through for 2–3 minutes. Serve with raita or papad."]},
    {name:"Milagu Rasam (Pepper Rasam)",region:"Tamil Nadu",group:"South India",main:["tomato", "black_pepper", "toor_dal"],extras:["cumin", "garlic", "tamarind", "curry_leaves", "coriander", "mustard_seeds", "red_chilli", "turmeric", "asafoetida", "ghee", "salt"],time:"30 minutes",description:"A hot, peppery rasam that clears the nose, a home remedy and a meal in one.",ingredients:["2 tbsp cooked toor dal (or the dal water)", "1 tomato, chopped", "1 tsp black pepper", "1 tsp cumin seeds", "3 garlic cloves", "1 small ball of tamarind, soaked in 200 ml warm water", "¼ tsp turmeric", "A few curry leaves", "Fresh coriander, chopped", "½ tsp mustard seeds", "1 dried red chilli", "A pinch of asafoetida", "1 tsp ghee", "Salt to taste"],steps:["Crush the pepper, cumin and garlic coarsely in a mortar.", "Mix the tamarind water, tomato, turmeric, salt and the crushed spices with 200 ml water. Bring to a boil and simmer for 8 minutes.", "Add the cooked dal and a spoon of dal water and heat until it begins to froth. Do not boil hard.", "Heat the ghee, add the mustard seeds, red chilli, curry leaves and asafoetida and let the mustard pop. Pour over the rasam and top with coriander.", "Serve in cups or with hot rice and a dry poriyal."]},
    {name:"Medu Vada",region:"Tamil Nadu",group:"South India",party:true,main:["urad_dal"],extras:["onion", "green_chilli", "ginger", "black_pepper", "curry_leaves", "cumin", "coconut", "oil", "salt"],time:"40 minutes",description:"Crisp outside, fluffy inside, the classic South Indian doughnut-shaped fritter. Needs soaking for 3 hours.",ingredients:["150 g whole white urad dal, soaked for 3 hours", "1 small onion, finely chopped", "1 green chilli, chopped", "1 tsp ginger, chopped", "½ tsp black pepper, crushed", "½ tsp cumin seeds", "A few curry leaves, chopped", "1 tbsp coconut pieces (optional)", "Oil for deep frying", "Salt to taste"],steps:["Drain the dal and grind it with very little water, adding a spoon at a time, into a thick, fluffy batter. It should hold its shape.", "Mix in the onion, green chilli, ginger, pepper, cumin, curry leaves, coconut and salt. Beat the batter with your hand for 1 minute to make it light.", "Heat the oil for deep frying on medium heat. Wet your hands, take a ball of batter, flatten it slightly and make a hole in the centre with your thumb.", "Slide it gently into the hot oil. Fry 3–4 vadas at a time for 4–5 minutes, turning, until deep golden and crisp.", "Drain on paper and serve hot with coconut chutney and sambar. Take great care with the hot oil."]},
    {name:"Chana Sundal",region:"Tamil Nadu",group:"South India",main:["chickpeas", "coconut"],extras:["mustard_seeds", "curry_leaves", "green_chilli", "red_chilli", "asafoetida", "urad_dal", "oil", "salt"],time:"15 minutes",description:"A warm, quick chickpea snack tempered with mustard and coconut, a Chennai beach favourite.",ingredients:["200 g cooked chickpeas (a tin, drained, works well)", "3 tbsp grated coconut", "1 green chilli, chopped", "1 dried red chilli", "½ tsp mustard seeds", "½ tsp urad dal", "A few curry leaves", "A pinch of asafoetida", "1 tbsp oil", "Salt to taste"],steps:["Rinse the chickpeas and drain well.", "Heat the oil, add the mustard seeds and urad dal and fry until the mustard pops and the dal turns golden.", "Add the red chilli, green chilli, curry leaves and asafoetida and fry for 30 seconds.", "Add the chickpeas and salt and stir for 3–4 minutes until hot through.", "Turn off the heat, stir in the coconut and serve warm."]},
    {name:"Paneer Tikka (Pan-Fried)",region:"Punjab",group:"North India",party:true,main:["paneer", "curd", "capsicum"],extras:["onion", "ginger", "garlic", "chilli_powder", "turmeric", "garam_masala", "coriander_powder", "gram_flour", "lemon", "oil", "salt"],time:"30 minutes",description:"Marinated paneer, capsicum and onion cooked on a pan until charred at the edges.",ingredients:["200 g paneer, cut into large cubes", "1 capsicum, cut into squares", "1 onion, cut into squares", "100 g thick curd", "1 tbsp gram flour", "1 tsp ginger-garlic paste", "1 tsp chilli powder", "½ tsp garam masala", "½ tsp coriander powder", "¼ tsp turmeric", "Juice of ½ lemon", "2 tbsp oil", "Salt to taste"],steps:["Mix the curd, gram flour, ginger-garlic paste, spices, lemon juice, half the oil and salt into a thick marinade.", "Gently coat the paneer, capsicum and onion in the marinade and leave for 15 minutes.", "Thread the pieces onto skewers or leave them loose. Heat the remaining oil in a flat pan on medium heat.", "Cook the pieces for 2–3 minutes on each side, turning, until browned and lightly charred at the edges.", "Squeeze over a little lemon and serve hot with mint chutney and sliced onion."]},
    {name:"Butter Chicken",region:"Punjab",group:"North India",party:true,main:["chicken", "tomato", "ghee"],extras:["onion", "ginger", "garlic", "curd", "chilli_powder", "garam_masala", "coriander_powder", "turmeric", "cashews", "milk", "oil", "salt"],time:"50 minutes",description:"Tender chicken in a smooth, mild, creamy tomato gravy finished with butter.",ingredients:["300 g boneless chicken, cut into pieces", "3 tomatoes, chopped", "1 onion, chopped", "1 tbsp ginger-garlic paste", "3 tbsp curd", "1 tsp chilli powder", "1 tsp garam masala", "1 tsp coriander powder", "¼ tsp turmeric", "8 cashews", "100 ml milk", "1 tbsp butter or ghee", "1 tbsp oil", "Salt to taste"],steps:["Marinate the chicken in the curd, half the ginger-garlic paste, chilli powder, turmeric and salt for 20 minutes.", "Heat the oil, add the onion and cook for 5 minutes. Add the remaining ginger-garlic paste, the tomatoes, cashews and coriander powder. Cook for 10 minutes until soft, then cool slightly and blend smooth.", "In the same pan, cook the marinated chicken for 8–10 minutes until lightly browned and nearly cooked.", "Pour in the blended gravy and 100 ml water, cover and simmer for 10 minutes until the chicken is cooked through.", "Stir in the milk, garam masala and the butter. Warm through without boiling hard. Serve with naan, chapati or rice."]},
    {name:"Gobi Paratha",region:"Punjab",group:"North India",main:["cauliflower", "wheat_flour"],extras:["green_chilli", "ginger", "coriander", "cumin", "garam_masala", "chilli_powder", "ghee", "oil", "salt"],time:"40 minutes",description:"Wholewheat flatbread stuffed with spiced grated cauliflower, a Punjabi breakfast.",ingredients:["150 g wheat flour (atta)", "200 g cauliflower, finely grated", "1 green chilli, finely chopped", "1 tsp ginger, grated", "½ tsp cumin seeds", "½ tsp chilli powder", "½ tsp garam masala", "Fresh coriander, chopped", "1 tbsp ghee or oil, plus more for cooking", "Salt to taste"],steps:["Knead the flour with salt, a little oil and water into a soft dough. Cover and rest for 15 minutes.", "Mix the grated cauliflower with the chilli, ginger, spices, coriander and salt. If it is very wet, squeeze out the water.", "Divide the dough into 4. Roll a ball into a small circle, put a spoon of filling in the middle, bring the edges together and seal. Press it flat and roll out gently into a paratha.", "Cook on a hot pan for 1 minute each side, then spread a little ghee on each side and cook for 1–2 minutes more until golden spots appear.", "Serve hot with curd, pickle or butter."]},
    {name:"Aloo Tikki",region:"Uttar Pradesh",group:"North India",party:true,main:["potato", "peas"],extras:["bread", "green_chilli", "ginger", "coriander", "cumin", "chilli_powder", "garam_masala", "oil", "salt"],time:"35 minutes",description:"Crisp, golden spiced potato patties filled with peas, a street-food favourite.",ingredients:["3 potatoes, boiled, peeled and mashed", "50 g green peas, boiled and lightly crushed", "1 slice bread, crumbled", "1 green chilli, chopped", "1 tsp ginger, grated", "½ tsp cumin seeds", "½ tsp chilli powder", "½ tsp garam masala", "Fresh coriander, chopped", "Oil for shallow frying", "Salt to taste"],steps:["Mix the mashed potato with the bread, spices, chilli, ginger, coriander and salt into a firm dough. Leave out the peas for now.", "Divide into 6 balls. Press each flat, add a few peas in the middle, fold the edges over and flatten into a round patty about 1.5 cm thick.", "Heat a flat pan with 2 tablespoons of oil on medium heat.", "Cook the tikkis for 3–4 minutes on each side without moving them too early, until deep golden and crisp, adding oil as needed.", "Serve hot with green chutney, tamarind chutney or curd."]},
    {name:"Egg Biryani",region:"Hyderabadi",group:"North India",party:true,main:["rice", "egg", "onion"],extras:["curd", "tomato", "ginger", "garlic", "green_chilli", "mint", "coriander", "garam_masala", "chilli_powder", "turmeric", "ghee", "oil", "salt"],time:"45 minutes",description:"Layered rice and spiced boiled eggs, an easy biryani for a weeknight.",ingredients:["200 g basmati rice", "4 eggs, hard-boiled and peeled", "2 onions, thinly sliced", "1 tomato, chopped", "80 g curd", "1 tbsp ginger-garlic paste", "2 green chillies, slit", "1 tsp chilli powder", "½ tsp turmeric", "1 tsp garam masala", "20 g mint and coriander, chopped", "2 tbsp ghee or oil", "Salt to taste"],steps:["Rinse the rice and soak it for 20 minutes. Cut a few small slits in each egg and rub them lightly with a pinch of chilli powder, turmeric and salt.", "Heat the ghee, fry the eggs for a minute until lightly golden, and take them out. In the same pan fry the onions until deep golden brown and keep a spoonful for the top.", "Add the ginger-garlic paste, tomato, curd, spices, herbs and salt. Cook for 8 minutes until thick, then add the eggs and 100 ml water.", "Boil the rice in plenty of salted water for 5 minutes until 70% cooked and drain.", "Spread the rice over the eggs, top with the fried onions and herbs, cover tightly and cook on the lowest heat for 15 minutes.", "Rest for 5 minutes, mix gently and serve with raita."]},
    {name:"Palak Dal",region:"Punjab",group:"North India",main:["spinach", "toor_dal"],extras:["onion", "tomato", "garlic", "cumin", "turmeric", "red_chilli", "lemon", "ghee", "salt"],time:"35 minutes",description:"Yellow dal cooked with spinach and finished with a sizzling garlic tadka.",ingredients:["100 g toor dal, washed", "150 g spinach, chopped", "1 onion, chopped", "1 tomato, chopped", "¼ tsp turmeric", "4 garlic cloves, sliced", "1 tsp cumin seeds", "2 dried red chillies", "1 tbsp ghee or oil", "Juice of ½ lemon", "Salt to taste"],steps:["Cook the dal with the turmeric, onion, tomato and 400 ml water until completely soft: 3–4 whistles in a pressure cooker, or 30–40 minutes in a pan.", "Mash the dal lightly and stir in the spinach and salt. Simmer for 4–5 minutes until the spinach is just cooked and still green.", "Heat the ghee, add the cumin, garlic and red chillies and fry until the garlic turns golden.", "Pour the tadka over the dal and add the lemon juice. Serve with rice or chapati."]},
    {name:"Goan Fish Curry",region:"Goa",group:"West India",main:["fish", "coconut", "tamarind"],extras:["onion", "garlic", "green_chilli", "red_chilli", "coriander_powder", "cumin", "turmeric", "oil", "salt"],time:"35 minutes",description:"Goa's everyday coconut and chilli fish curry, sour and fiery with a smooth gravy.",ingredients:["250 g fish steaks", "5 tbsp grated coconut", "4 dried red chillies (Kashmiri if you have them)", "1 tsp coriander powder", "½ tsp cumin seeds", "¼ tsp turmeric", "4 garlic cloves", "1 small onion, sliced", "1 small ball of tamarind, soaked in 100 ml warm water", "1 green chilli, slit", "1 tbsp oil", "Salt to taste"],steps:["Grind the coconut with the red chillies, coriander powder, cumin, turmeric and garlic into a fine paste, using a little water.", "Heat the oil, fry the onion for 4 minutes until soft, then add the ground paste and cook for 3 minutes.", "Add the tamarind water, 150 ml water, the green chilli and salt. Bring to a gentle boil and simmer for 5 minutes.", "Add the fish, cover and simmer on low for 8–10 minutes until cooked through. Do not stir; just tilt the pan.", "Rest for 10 minutes and serve with rice."]},
    {name:"Khandvi",region:"Gujarat",group:"West India",party:true,main:["gram_flour", "curd"],extras:["ginger", "green_chilli", "mustard_seeds", "curry_leaves", "coconut", "coriander", "turmeric", "asafoetida", "oil", "salt"],time:"30 minutes",description:"Soft, silky rolls of gram flour and curd, tempered with mustard and topped with coconut.",ingredients:["100 g gram flour (besan), sifted", "100 g sour curd", "300 ml water", "¼ tsp turmeric", "1 tsp ginger-green chilli paste", "A pinch of asafoetida", "1 tbsp oil, plus more for greasing", "1 tsp mustard seeds", "A few curry leaves", "2 tbsp grated coconut", "Fresh coriander, chopped", "Salt to taste"],steps:["Whisk the gram flour, curd, water, turmeric, ginger-chilli paste, asafoetida and salt until completely smooth, with no lumps.", "Cook on medium-low heat, stirring all the time, for 8–10 minutes until it becomes very thick and leaves the sides of the pan.", "Quickly spread a thin layer on the back of a few greased plates or a clean worktop. Work fast, because it sets as it cools.", "Let it cool for 5 minutes, then cut into strips about 4 cm wide and roll each strip up gently.", "Heat the oil, add the mustard seeds and curry leaves and pour over the rolls. Top with coconut and coriander."]},
    {name:"Bharli Vangi (Stuffed Brinjal)",region:"Maharashtra",group:"West India",main:["aubergine", "peanuts", "coconut"],extras:["onion", "jaggery", "tamarind", "red_chilli", "coriander_powder", "cumin", "garam_masala", "turmeric", "mustard_seeds", "curry_leaves", "oil", "salt"],time:"40 minutes",description:"Small brinjals stuffed with a spicy peanut and coconut masala and cooked until soft.",ingredients:["250 g small brinjals (aubergines)", "3 tbsp roasted peanuts", "3 tbsp grated coconut", "1 small onion, finely chopped", "1 tsp chilli powder", "1 tsp coriander powder", "½ tsp cumin seeds", "½ tsp garam masala", "¼ tsp turmeric", "1 tsp jaggery", "A little tamarind pulp", "½ tsp mustard seeds", "A few curry leaves", "3 tbsp oil", "Salt to taste"],steps:["Dry-roast the peanuts and the coconut for 2 minutes. Cool and grind them coarsely with the chilli powder, coriander powder, cumin, garam masala, jaggery, tamarind and salt to make the stuffing.", "Cut a cross into each brinjal from the bottom, leaving the stalk on. Stuff each one with the masala.", "Heat the oil, add the mustard seeds, curry leaves, onion and turmeric and fry for 4 minutes.", "Gently place the brinjals in the pan, add any leftover masala and 100 ml water. Cover and cook on low for 15–20 minutes, turning once, until the brinjals are soft.", "Serve with bhakri, chapati or rice."]},
    {name:"Dal Dhokli",region:"Gujarat",group:"West India",party:true,main:["toor_dal", "wheat_flour"],extras:["tamarind", "jaggery", "peanuts", "turmeric", "chilli_powder", "cumin", "mustard_seeds", "curry_leaves", "ginger", "green_chilli", "coriander", "asafoetida", "ghee", "oil", "salt"],time:"50 minutes",description:"Wheat flour diamonds simmered in a sweet-sour Gujarati dal, a full meal in one pot.",ingredients:["100 g toor dal, washed", "120 g wheat flour", "½ tsp turmeric (plus ¼ tsp for the dough)", "1 tsp chilli powder", "1 tsp ajwain or cumin seeds", "1 tsp ginger-green chilli paste", "1 tbsp tamarind pulp", "1 tbsp jaggery", "2 tbsp peanuts", "½ tsp mustard seeds", "A few curry leaves", "A pinch of asafoetida", "1 tbsp ghee or oil", "Fresh coriander, chopped", "Salt to taste"],steps:["Cook the dal with half the turmeric and 500 ml water until soft, then mash it well and add more water to make a thin soup.", "Make a firm dough with the wheat flour, a pinch of turmeric, chilli powder, ajwain, salt, a spoon of oil and water. Rest for 10 minutes, roll thin and cut into small diamonds.", "Heat the ghee, add the mustard seeds, curry leaves, asafoetida and the peanuts, then pour in the dal. Add the tamarind, jaggery, ginger-chilli paste and salt and boil for 5 minutes.", "Drop the dough pieces one by one into the boiling dal. Simmer on medium-low heat for 12–15 minutes, stirring now and then, until the dhokli are cooked through and soft.", "Top with coriander and serve hot."]},
    {name:"Methi Muthia",region:"Gujarat",group:"West India",main:["fenugreek", "gram_flour", "wheat_flour"],extras:["green_chilli", "ginger", "turmeric", "chilli_powder", "coriander_powder", "jaggery", "lemon", "mustard_seeds", "oil", "salt"],time:"40 minutes",description:"Steamed fenugreek and flour dumplings, then pan-tempered with mustard, a Gujarati snack or light meal.",ingredients:["100 g fresh fenugreek (methi) leaves, chopped", "60 g gram flour", "60 g wheat flour", "1 green chilli, chopped", "1 tsp ginger, grated", "¼ tsp turmeric", "1 tsp chilli powder", "1 tsp coriander powder", "1 tsp jaggery", "1 tsp lemon juice", "1 tbsp oil for the dough, plus 1 tbsp for tempering", "½ tsp mustard seeds", "Salt to taste"],steps:["Mix the fenugreek with the flours, spices, ginger, chilli, jaggery, lemon juice, salt and a spoon of oil. Add 2–3 tablespoons of water to bind it into a soft, non-sticky dough. Do not add more, because the leaves release water.", "Shape the dough into 2 long rolls, each about 4 cm thick.", "Steam the rolls for 15–18 minutes until a knife comes out clean. Cool for 10 minutes and cut into rounds.", "Heat the oil, add the mustard seeds and the slices and shallow-fry for 3–4 minutes until golden.", "Serve warm with tea, curd or green chutney."]},
    {name:"Dimer Dalna (Bengali Egg Curry)",region:"Bengal",group:"East India",main:["egg", "potato", "onion"],extras:["tomato", "ginger", "garlic", "cumin", "turmeric", "chilli_powder", "garam_masala", "coriander_powder", "oil", "salt"],time:"35 minutes",description:"Fried boiled eggs and potatoes in a mildly spiced, golden onion gravy.",ingredients:["3 eggs, hard-boiled and peeled", "1 potato, peeled and cut into large chunks", "2 onions, grated or finely chopped", "1 tomato, chopped", "1 tsp ginger-garlic paste", "½ tsp cumin seeds", "½ tsp turmeric", "1 tsp chilli powder", "½ tsp coriander powder", "½ tsp garam masala", "3 tbsp oil", "Salt to taste"],steps:["Rub the eggs with a pinch of turmeric and salt. Fry them in 1 tablespoon of oil for 1–2 minutes until lightly golden and take them out. Fry the potato chunks in the same oil until golden and set aside.", "In the remaining oil, add the cumin seeds and the onions and cook for 6–8 minutes until golden.", "Add the ginger-garlic paste and cook for a minute, then the tomato, turmeric, chilli powder, coriander powder and salt. Cook for 5 minutes, sprinkling water if it sticks.", "Add the potatoes and 250 ml water, cover and simmer for 10 minutes until the potatoes are soft.", "Add the eggs and the garam masala, simmer for 3 minutes and serve with rice or luchi."]},
    {name:"Alur Dom",region:"Bengal",group:"East India",party:true,main:["potato", "tomato"],extras:["ginger", "cumin", "turmeric", "chilli_powder", "garam_masala", "red_chilli", "coriander", "mustard_seeds", "oil", "salt"],time:"40 minutes",description:"Baby potatoes fried and simmered in a spicy tomato gravy, a Bengali festival favourite.",ingredients:["300 g baby potatoes (or small potatoes, halved), boiled and peeled", "2 tomatoes, chopped", "1 tsp ginger paste", "1 tsp cumin powder", "½ tsp turmeric", "1 tsp chilli powder", "½ tsp garam masala", "1 dried red chilli", "½ tsp mustard seeds", "Fresh coriander, chopped", "3 tbsp oil", "Salt to taste"],steps:["Prick the boiled potatoes all over with a fork. Fry them in 2 tablespoons of oil for 5 minutes until golden and crisp at the edges. Take them out.", "In the same pan add the remaining oil, mustard seeds and red chilli. When the mustard pops, add the ginger paste and the tomatoes.", "Add the turmeric, cumin, chilli powder and salt and cook for 8 minutes until the tomatoes break down and the oil separates.", "Add the potatoes and 150 ml water. Cover and simmer for 10 minutes so the masala goes into the potatoes.", "Stir in the garam masala and coriander and serve with luchi, paratha or rice."]},
    {name:"Luchi",region:"Bengal",group:"East India",party:true,main:["wheat_flour"],extras:["ghee", "oil", "salt"],time:"30 minutes",description:"Soft, puffed deep-fried bread from Bengal, made with plain flour. Serve with Alur Dom.",ingredients:["150 g plain flour (maida), or half atta and half maida", "1 tbsp ghee or oil, for the dough", "¼ tsp salt", "½ tsp sugar", "About 80 ml warm water", "Oil for deep frying"],steps:["Mix the flour, salt, sugar and ghee, rubbing it in until it looks like breadcrumbs. Add water a little at a time and knead into a smooth, firm dough. Rest it under a damp cloth for 20 minutes.", "Divide the dough into small balls and roll each into a thin circle, about 10 cm wide. Use only a little oil, not flour, so the oil stays clean.", "Heat the oil in a deep pan on medium heat until a small piece of dough rises to the top straight away.", "Slide in a luchi and press gently with a slotted spoon so that it puffs. Fry for about 30 seconds on each side until pale golden. Take great care with the hot oil.", "Drain on paper and serve hot with Alur Dom, Dimer Dalna or just with sugar."]},
    {name:"Bengali Tomato Chutney",region:"Bengal",group:"East India",main:["tomato", "jaggery"],extras:["ginger", "mustard_seeds", "red_chilli", "cumin", "lemon", "oil", "salt"],time:"25 minutes",description:"A sweet, tangy, glossy tomato chutney, served at the end of a Bengali meal.",ingredients:["3 tomatoes, chopped", "3 tbsp jaggery (or sugar)", "1 tsp ginger, grated", "½ tsp mustard seeds", "½ tsp cumin seeds", "1 dried red chilli", "1 tsp lemon juice", "1 tbsp oil", "A pinch of salt"],steps:["Heat the oil, add the mustard seeds, cumin and red chilli and let the mustard pop.", "Add the ginger and the tomatoes with the salt and cook for 8 minutes until soft and pulpy.", "Add the jaggery and 100 ml water and simmer on low heat for 8–10 minutes until thick and glossy.", "Stir in the lemon juice, cool and serve with rice, papad or luchi."]},
    {name:"Sorshe Maach (Mustard Fish)",region:"Bengal",group:"East India",main:["fish", "mustard_seeds"],extras:["green_chilli", "turmeric", "chilli_powder", "oil", "salt"],time:"30 minutes",description:"Fish cooked in a sharp, pungent mustard sauce, a Bengali classic with hot rice.",ingredients:["250 g fish steaks", "2 tbsp mustard seeds, soaked in warm water for 15 minutes", "2 green chillies", "¼ tsp turmeric (plus a pinch for the fish)", "½ tsp chilli powder", "3 tbsp mustard oil or any oil", "Salt to taste"],steps:["Rub the fish with a pinch of turmeric and salt and leave for 10 minutes.", "Grind the soaked mustard seeds, 1 green chilli, a pinch of salt and a little water in a blender for just 10–20 seconds into a paste. Grinding for longer makes it bitter.", "Heat 1 tablespoon of oil and lightly fry the fish for 1 minute on each side. Take it out.", "Add the rest of the oil, the turmeric and chilli powder, then the mustard paste with 200 ml water. Simmer for 3 minutes.", "Add the fish and the remaining green chilli, cover and cook on low for 8 minutes until cooked through. Serve with rice."]},
    {name:"Masala Oats",region:"Pan-Indian",group:"Across India",main:["oats", "onion", "tomato"],extras:["green_chilli", "ginger", "turmeric", "chilli_powder", "cumin", "mustard_seeds", "curry_leaves", "carrot", "peas", "coriander", "oil", "salt"],time:"15 minutes",description:"Savoury oats cooked like upma, with onion, tomato and spices, a quick high-fibre breakfast.",ingredients:["60 g rolled oats", "1 small onion, chopped", "1 tomato, chopped", "1 small carrot, finely chopped", "2 tbsp green peas", "1 green chilli, chopped", "1 tsp ginger, grated", "½ tsp mustard seeds", "½ tsp cumin seeds", "A few curry leaves", "¼ tsp turmeric", "½ tsp chilli powder", "Fresh coriander, chopped", "1 tbsp oil", "Salt to taste"],steps:["Dry-roast the oats in a pan for 2 minutes until they smell nutty. Keep aside.", "Heat the oil, add the mustard seeds and cumin and let the mustard pop. Add the curry leaves, green chilli and ginger.", "Add the onion and cook for 3 minutes. Add the carrot, peas and tomato with the turmeric, chilli powder and salt and cook for 4 minutes until soft.", "Add 200 ml water and bring it to a boil. Stir in the oats and cook on low heat for 3–4 minutes until thick and creamy.", "Top with coriander and serve hot."]}
  ];

  const labels = {
    tomato:"tomato", potato:"potato", lentils:"lentils / dal",
    dosa_batter:"dosa or idli batter", aubergine:"brinjal",
    green_chilli:"green chilli", curry_leaves:"curry leaves",
    mustard_seeds:"mustard seeds", garam_masala:"garam masala",
    wheat_flour:"wheat flour (atta)", gram_flour:"gram flour (besan)",
    poha:"poha (flattened rice)", rajma:"rajma (kidney beans)",
    poppy_seeds:"poppy seeds (posto)", cucumber:"cucumber", bread:"bread / pav"
  };

  const label = key => labels[key] || key.replaceAll("_", " ");

  // Picture for each dish. A real photo named <dish>.jpg in the images
  // folder is used automatically if it exists; otherwise the illustration.
  const slugOf = dish =>
    dish.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

  function dishImage(dish, small) {
    const img = document.createElement("img");
    const slug = slugOf(dish);
    img.alt = dish.name + " (" + dish.region + ")";
    img.loading = "lazy";
    img.decoding = "async";
    if (small) {
      img.src = "/images/thumbs/" + slug + ".png";
      img.width = 320;
      img.height = 240;
      img.style.cssText =
        "display:block;width:100%;height:auto;aspect-ratio:4/3;object-fit:cover;" +
        "border-radius:10px;margin-bottom:10px;background:#efe3c3;";
    } else {
      img.src = "/images/" + slug + ".jpg";
      img.onerror = () => {
        img.onerror = null;
        img.src = "/images/" + slug + ".png";
      };
      img.width = 800;
      img.height = 600;
      img.style.cssText =
        "display:block;width:100%;max-width:560px;height:auto;aspect-ratio:4/3;" +
        "object-fit:cover;border-radius:14px;margin:6px 0 12px;background:#efe3c3;";
    }
    return img;
  }

  const chipStyle = on =>
    "padding:8px 14px;border-radius:999px;font-weight:600;cursor:pointer;" +
    "border:1px solid #176b43;" +
    (on ? "background:#176b43;color:white;" : "background:white;color:#176b43;");

  // ---- Servings scaler: recipes are written for 2 people ----
  const FRAC = { "¼": 0.25, "½": 0.5, "¾": 0.75, "⅓": 1 / 3, "⅔": 2 / 3 };
  const FRAC_OUT = ["", "¼", "½", "¾"];

  function toNumber(text) {
    let total = 0;
    let found = false;
    const m = /^(\d+(?:\.\d+)?)?([¼½¾⅓⅔])?$/.exec(text);
    if (!m || (!m[1] && !m[2])) return null;
    if (m[1]) { total += parseFloat(m[1]); found = true; }
    if (m[2]) { total += FRAC[m[2]]; found = true; }
    return found ? total : null;
  }

  // 2.5 -> "2½", 0.25 -> "¼"
  function niceFraction(value, step) {
    const rounded = Math.round(value / step) * step;
    let whole = Math.floor(rounded + 1e-9);
    let part = Math.round((rounded - whole) * 4);
    if (part === 4) { whole += 1; part = 0; }
    if (whole === 0 && part === 0) return "¼";
    return (whole ? String(whole) : "") + FRAC_OUT[part];
  }

  function trimDecimal(value) {
    return String(Math.round(value * 100) / 100);
  }

  // Returns {text, unit} for a scaled amount.
  function formatAmount(value, unit) {
    if (unit === "g") {
      if (value >= 1000) return trimDecimal(value / 1000) + " kg";
      return Math.max(5, Math.round(value / 5) * 5) + " g";
    }
    if (unit === "ml") {
      if (value >= 1000) { const l = trimDecimal(value / 1000); return l + (l === "1" ? " litre" : " litres"); }
      return Math.max(5, Math.round(value / 5) * 5) + " ml";
    }
    if (unit === "tsp" || unit === "tbsp") {
      let tsp = unit === "tsp" ? value : value * 3;
      if (tsp >= 3) {
        const tbsp = tsp / 3;
        return niceFraction(tbsp, tbsp >= 4 ? 0.5 : 0.25) + " tbsp";
      }
      return niceFraction(tsp, 0.25) + " tsp";
    }
    if (unit === "cup") {
      return niceFraction(value, 0.25) + (value > 1 ? " cups" : " cup");
    }
    return null;
  }

  const MEASURES = ["g", "ml", "tsp", "tbsp", "cup"];
  const COUNT_UNITS = ["can", "slice", "clove", "bunch", "sprig", "piece", "stick"];

  function pluralWord(word) {
    if (/s$/.test(word)) return word;
    if (/(?:tomato|potato)$/.test(word)) return word + "es";
    if (/chilli$/.test(word)) return word.slice(0, -1) + "ies";
    if (/leaf$/.test(word)) return word.slice(0, -4) + "leaves";
    return word + "s";
  }

  // Scales the first amount in an ingredient line. Lines with no amount
  // ("Salt to taste") are returned unchanged.
  function scaleLine(text, factor) {
    if (factor === 1) return text;
    const re = /^((?:About |Juice of )?)((?:\d+(?:\.\d+)?)?[¼½¾⅓⅔]?)(?:\s*[–-]\s*((?:\d+(?:\.\d+)?)?[¼½¾⅓⅔]?))?(\s+)(.*)$/;
    const m = re.exec(text);
    if (!m) return text;
    const lo = toNumber(m[2]);
    if (lo === null) return text;
    const hi = m[3] !== undefined && m[3] !== "" ? toNumber(m[3]) : null;
    const prefix = m[1], gap = m[4];
    let rest = m[5];

    const unitMatch = /^(g|kg|ml|l|tsp|tbsp|cups?)\b/.exec(rest);
    if (unitMatch) {
      let unit = unitMatch[1].replace(/^cups$/, "cup");
      let a = lo, b = hi;
      if (unit === "kg") { a *= 1000; if (b !== null) b *= 1000; unit = "g"; }
      if (unit === "l") { a *= 1000; if (b !== null) b *= 1000; unit = "ml"; }
      const after = rest.slice(unitMatch[0].length);
      const big = formatAmount((b !== null ? b : a) * factor, unit);
      if (b === null) return prefix + big + after;
      // Range: use the unit chosen for the larger value for both ends.
      const bigUnit = big.replace(/^[\d.¼½¾⅓⅔]+\s*/, "");
      let lowText = formatAmount(a * factor, unit);
      let lowUnit = lowText.replace(/^[\d.¼½¾⅓⅔]+\s*/, "");
      if ((bigUnit === "kg" && unit === "g") || (/^litre/.test(bigUnit) && unit === "ml")) {
        // show both ends in the big unit, e.g. 0.5–1 litre
        lowText = trimDecimal(a * factor / 1000);
        lowUnit = bigUnit;
      }
      if (lowUnit === bigUnit) {
        return prefix + lowText.replace(/\s*[^\d.¼½¾⅓⅔].*$/, "") + "–" + big + after;
      }
      return prefix + lowText + "–" + big + after;
    }

    // Counted things: 2 tomatoes, 1 can, 3 eggs
    const scaled = (b) => {
      const v = b * factor;
      return v >= 5 ? String(Math.round(v)) : niceFraction(v, 0.5);
    };
    const loText = scaled(lo);
    const amount = hi === null ? loText : loText + "–" + scaled(hi);
    const top = (hi === null ? lo : hi) * factor;
    if (lo <= 1 && top > 1 && (hi === null || hi <= 1)) {
      const first = rest.split(/[\s,(]/)[0];
      if (COUNT_UNITS.includes(first)) {
        rest = pluralWord(first) + rest.slice(first.length);
      } else {
        const headEnd = rest.search(/,| \(| and | or /);
        const head = headEnd === -1 ? rest : rest.slice(0, headEnd);
        const tail = headEnd === -1 ? "" : rest.slice(headEnd);
        const words = head.split(" ");
        words[words.length - 1] = pluralWord(words[words.length - 1]);
        rest = words.join(" ") + tail;
      }
    }
    return prefix + amount + gap + rest;
  }

  const SERVING_CHOICES = [2, 4, 6, 10, 20, 30];

  function scaleNote(servings, usesRice) {
    const notes = [];
    if (servings >= 6) {
      notes.push("Cooking for a crowd? Use a large, wide pot and cook in batches if needed. Cooking time can be a little longer than shown.");
    }
    if (servings >= 10) {
      notes.push("Add salt, chilli and spices in stages and taste as you go. Big batches rarely need the full scaled amount.");
      if (usesRice) {
        notes.push("Rice in a big covered pot loses less steam, so start with about 10% less water than shown and top up if needed.");
      }
    }
    return notes;
  }

  // Dishes from every region are treated equally: best ingredient match first.
  const byPriority = (a, b) =>
    b.matched.length - a.matched.length ||
    a.name.localeCompare(b.name);
  let available = [];
  let shown = new Set();
  let lastSuggestions = null;
  let lastCounts = null;
  let maxMinutes = null;
  let partyOnly = false;
  let syncPicks = () => {};

  const minutesOf = dish => parseInt(dish.time, 10) || 0;

  // Clears the results without moving the cursor into the text box.
  function clearResults() {
    available = [];
    lastCounts = null;

    const result = resultArea();
    result.replaceChildren();

    const message = document.createElement("p");
    message.textContent =
      "Pick or type the ingredients you have and I'll suggest what to cook.";
    result.appendChild(message);

    syncPicks();
  }

  function findIngredients(text) {
    let remaining = " " + text.toLowerCase() + " ";
    const found = new Set();

    phraseList.forEach(({ key, word }) => {
      const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const pattern = new RegExp("(^|[^a-z])" + escaped + "(?=[^a-z]|$)", "g");

      // When a phrase matches, blank it out so shorter words inside it
      // (like "coriander" in "coriander powder") are not counted again.
      remaining = remaining.replace(pattern, (match, before) => {
        found.add(key);
        return before + " ";
      });
    });

    found.forEach(key => (implies[key] || []).forEach(k => found.add(k)));
    return Array.from(found);
  }

  function resultArea() {
    let result = content.querySelector(".chat-result");

    if (!result) {
      result = document.createElement("section");
      result.className = "chat-result";
      result.style.cssText =
        "grid-column:1/-1;width:100%;margin-top:24px;padding:20px;background:#f0f6ef;border-radius:14px;text-align:left;line-height:1.6;color:#234b35;box-sizing:border-box;";
      content.appendChild(result);
    }

    return result;
  }

  function makeButton(text, callback) {
    const el = document.createElement("button");
    el.type = "button";
    el.textContent = text;
    el.style.cssText =
      "padding:10px 16px;margin:8px 8px 0 0;border:0;border-radius:8px;background:#176b43;color:white;font-weight:600;cursor:pointer;";
    el.addEventListener("click", callback);
    return el;
  }

  function renderRecipe(dish) {
    const result = resultArea();
    result.replaceChildren();

    result.appendChild(makeButton("← Back to suggestions", () => {
      if (available.length) renderSuggestions(); else clearResults();
    }));

    const heading = document.createElement("h2");
    heading.textContent = "🍲 " + dish.name;
    heading.style.color = "#176b43";
    result.appendChild(heading);
    result.appendChild(dishImage(dish, false));

    const description = document.createElement("p");
    description.textContent = dish.description;
    result.appendChild(description);

    let servings = 2;
    const meta = document.createElement("p");
    const setMeta = () => {
      meta.textContent =
        "Serves " + servings + " · Estimated total time: " + dish.time +
        (dish.region ? " · " + dish.region : "") +
        (dish.party ? " · 🎉 Good for parties" : "");
    };
    setMeta();
    result.appendChild(meta);

    const pageLink = document.createElement("p");
    const anchor = document.createElement("a");
    anchor.href = "/recipes/" + slugOf(dish) + ".html";
    anchor.textContent = "Open this recipe as its own page (easy to share) →";
    anchor.style.cssText = "color:#176b43;font-weight:600;";
    pageLink.appendChild(anchor);
    result.appendChild(pageLink);

    const shareP = document.createElement("p");
    const share = document.createElement("a");
    const shareUrl = "https://ennasamayal.com/recipes/" + slugOf(dish) + ".html";
    share.href = "https://wa.me/?text=" + encodeURIComponent(
      dish.name + " - ready in " + dish.time + ". Full recipe: " + shareUrl);
    share.target = "_blank";
    share.rel = "noopener";
    share.textContent = "💬 Share on WhatsApp";
    share.style.cssText =
      "display:inline-block;padding:9px 16px;border-radius:999px;background:#25d366;" +
      "color:#fff;font-weight:700;font-size:14px;text-decoration:none;";
    shareP.appendChild(share);
    result.appendChild(shareP);

    if (window.Enna) {
      const row = document.createElement("p");
      row.style.cssText = "display:flex;flex-wrap:wrap;gap:10px;margin:6px 0 10px;";
      const saveButton = document.createElement("button");
      saveButton.type = "button";
      const paintSave = () => {
        const on = window.Enna.isSaved(slugOf(dish));
        saveButton.textContent = on ? "♥ Saved" : "♡ Save recipe";
        saveButton.setAttribute("aria-pressed", on ? "true" : "false");
        saveButton.style.cssText = chipStyle(on);
      };
      paintSave();
      saveButton.addEventListener("click", () => {
        window.Enna.toggleSaved(slugOf(dish));
        paintSave();
      });
      const cookButton = document.createElement("button");
      cookButton.type = "button";
      cookButton.textContent = "👩‍🍳 Cook along";
      cookButton.style.cssText =
        "padding:8px 14px;border-radius:999px;font-weight:700;cursor:pointer;" +
        "border:1px solid #e8a317;background:#e8a317;color:#3d2a05;";
      cookButton.addEventListener("click", () => window.Enna.openCook(dish.name, dish.steps, dish.ingredients, slugOf(dish)));
      row.append(saveButton, cookButton);
      result.appendChild(row);
    }

    let renderIngredients = () => {};
    const picker = document.createElement("div");
    picker.style.cssText =
      "display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:14px 0 6px;";
    const pickerLabel = document.createElement("strong");
    pickerLabel.textContent = "🍽 Cooking for how many people?";
    picker.appendChild(pickerLabel);
    const pickerButtons = [];
    const paintPicker = () =>
      pickerButtons.forEach(([b, n]) => {
        b.style.cssText = chipStyle(n === servings);
        b.setAttribute("aria-pressed", n === servings ? "true" : "false");
      });
    SERVING_CHOICES.forEach(n => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = String(n);
      b.addEventListener("click", () => {
        servings = n;
        setMeta();
        renderIngredients();
        paintPicker();
      });
      pickerButtons.push([b, n]);
      picker.appendChild(b);
    });
    paintPicker();
    result.appendChild(picker);

    const ingredientsHeading = document.createElement("h3");
    ingredientsHeading.textContent = "Ingredients";
    result.appendChild(ingredientsHeading);

    const note = document.createElement("p");
    note.textContent = "Tick ingredients as you prepare them.";
    result.appendChild(note);

    const list = document.createElement("div");
    list.style.cssText =
      "padding:12px 16px;background:white;border-radius:10px;border:1px solid #dce8da;";

    const scaleNotes = document.createElement("div");
    const usesRice = dish.main.includes("rice") &&
      dish.ingredients.some(item => /\bwater\b/.test(item));

    renderIngredients = () => {
      list.replaceChildren();
      const factor = servings / 2;

      dish.ingredients.forEach(item => {
        const line = document.createElement("label");
        line.style.cssText =
          "display:flex;gap:10px;align-items:flex-start;margin:8px 0;cursor:pointer;";

        const check = document.createElement("input");
        check.type = "checkbox";

        const span = document.createElement("span");
        span.textContent = scaleLine(item, factor);

        check.addEventListener("change", () => {
          span.style.textDecoration = check.checked ? "line-through" : "none";
          span.style.opacity = check.checked ? ".65" : "1";
        });

        line.append(check, span);
        list.appendChild(line);
      });

      scaleNotes.replaceChildren();
      scaleNote(servings, usesRice).forEach(text => {
        const p = document.createElement("p");
        p.textContent = "💡 " + text;
        p.style.cssText =
          "margin:10px 0 0;padding:10px 12px;border-left:4px solid #e8a317;" +
          "background:#fff8e6;border-radius:6px;font-size:14px;";
        scaleNotes.appendChild(p);
      });
    };

    renderIngredients();
    result.appendChild(list);
    result.appendChild(scaleNotes);

    const stepsHeading = document.createElement("h3");
    stepsHeading.textContent = "Step-by-step instructions";
    result.appendChild(stepsHeading);

    const steps = document.createElement("ol");

    dish.steps.forEach(step => {
      const li = document.createElement("li");
      li.textContent = step;
      li.style.marginBottom = "10px";
      steps.appendChild(li);
    });

    result.appendChild(steps);
    result.scrollIntoView({ behavior:"smooth", block:"nearest" });
  }

  function renderSuggestions(shouldScroll = true) {
    const result = resultArea();
    result.replaceChildren();

    const heading = document.createElement("h2");
    heading.textContent = "Let's cook with what you have! 🍲";
    heading.style.cssText =
      "margin:0 0 10px;font-size:22px;color:#176b43;";
    result.appendChild(heading);

    const summary = document.createElement("p");
    summary.textContent = "Your ingredients (tap one to remove it):";
    summary.style.marginBottom = "4px";
    result.appendChild(summary);

    const chips = document.createElement("div");
    chips.style.cssText =
      "display:flex;flex-wrap:wrap;gap:8px;margin-bottom:8px;";

    available.forEach(key => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.textContent = label(key) + " ✕";
      chip.setAttribute("aria-label", "Remove " + label(key));
      chip.style.cssText =
        "padding:6px 12px;border:1px solid #176b43;border-radius:999px;" +
        "background:white;color:#176b43;font-weight:600;cursor:pointer;";
      chip.addEventListener("click", () => {
        const dropped = [key, ...(implies[key] || [])];
        available = available.filter(k => !dropped.includes(k));
        if (available.length) {
          renderSuggestions(false);
        } else {
          clearResults();
        }
      });
      chips.appendChild(chip);
    });

    result.appendChild(chips);

    if (maxMinutes !== null) {
      const timeNote = document.createElement("p");
      timeNote.textContent =
        "⏱ Showing dishes ready in " + maxMinutes + " minutes or less.";
      result.appendChild(timeNote);
    }

    if (partyOnly) {
      const partyNote = document.createElement("p");
      partyNote.textContent =
        "🎉 Showing party-friendly dishes only. Open a recipe and choose how many people you are cooking for.";
      result.appendChild(partyNote);
    }

    // Compare every dish with the ingredients entered.
    const analysed = dishes
      .filter(dish => maxMinutes === null || minutesOf(dish) <= maxMinutes)
      .filter(dish => !partyOnly || dish.party)
      .map(dish => {
      const matched = dish.main.filter(key => available.includes(key));
      const missing = dish.main.filter(key => !available.includes(key));

      return {
        ...dish,
        matched,
        missing,
        ratio: matched.length / dish.main.length
      };
    });

    // 1. Every main ingredient is available.
    const ready = analysed.filter(dish =>
      dish.matched.length > 0 && dish.missing.length === 0
    );

    // 2. At least one main ingredient matches and exactly
    // one main ingredient is missing.
    const nearlyReady = analysed.filter(dish =>
      dish.matched.length > 0 &&
      dish.missing.length === 1
    );

    // 3. Other relevant dishes, without duplicating the
    // dishes already shown in the first two sections.
    ready.sort(byPriority);
    nearlyReady.sort(byPriority);

    const readyNames = new Set(ready.map(dish => dish.name));
    const nearlyNames = new Set(nearlyReady.map(dish => dish.name));

    const suggestions = analysed
      .filter(dish =>
        dish.matched.length > 0 &&
        !readyNames.has(dish.name) &&
        !nearlyNames.has(dish.name)
      )
      .sort((a, b) =>
        b.ratio - a.ratio ||
        b.matched.length - a.matched.length
      )
      .slice(0, 4);

    // Create a heading for each section.
    function addSection(title, subtitle) {
      const section = document.createElement("section");
      section.style.marginTop = "24px";

      const h = document.createElement("h3");
      h.textContent = title;
      h.style.cssText = "color:#176b43;margin-bottom:6px;";

      const p = document.createElement("p");
      p.textContent = subtitle;

      section.append(h, p);
      result.appendChild(section);
      return section;
    }

    // Render one dish card.
    function addDishCard(section, dish, type) {
      const card = document.createElement("article");
      card.style.cssText =
        "padding:14px;margin:12px 0;background:white;" +
        "border:1px solid #dce8da;border-radius:12px;";

      const title = document.createElement("h4");
      title.textContent = dish.name;
      title.style.cssText =
        "margin:0 0 8px;font-size:18px;color:#176b43;";

      const description = document.createElement("p");
      description.textContent = dish.description;

      const have = document.createElement("p");
      have.textContent =
        "You have: " + dish.matched.map(label).join(", ");

      const where = document.createElement("p");
      where.textContent = "📍 " + dish.region + (dish.party ? " · 🎉 Party-friendly" : "");
      where.style.cssText = "margin:0 0 6px;font-size:12px;font-weight:600;color:#6d7869;";

      card.append(dishImage(dish, true), title, where, description, have);

      if (type === "ready") {
        const status = document.createElement("p");
        status.textContent =
          "✅ You have all the main ingredients.";
        card.appendChild(status);
      } else if (type === "nearly") {
        const missing = document.createElement("p");
        missing.textContent =
          "🛒 You need: " + dish.missing.map(label).join(", ");
        card.appendChild(missing);
      } else {
        const missing = document.createElement("p");
        missing.textContent = dish.missing.length
          ? "You may also need: " + dish.missing.map(label).join(", ")
          : "You have the main ingredients.";
        card.appendChild(missing);
      }

      const time = document.createElement("p");
      time.textContent =
        "Estimated time: " + dish.time + (dish.region ? " · " + dish.region : "");

      const view = makeButton("View full recipe →", () => {
        renderRecipe(dish);
      });

      card.append(time, view);
      section.appendChild(card);
    }

    // Show the first few dishes, with a button to reveal the rest.
    function addDishList(section, list, type) {
      const limit = 5;
      list.slice(0, limit).forEach(dish => addDishCard(section, dish, type));

      if (list.length > limit) {
        const more = makeButton(
          "Show " + (list.length - limit) + " more " + (list.length - limit === 1 ? "dish" : "dishes"),
          () => {
            list.slice(limit).forEach(dish => addDishCard(section, dish, type));
            more.remove();
          }
        );
        more.style.background = "#52685a";
        section.appendChild(more);
      }
    }

    // SECTION 1: dishes ready to make.
    const readySection = addSection(
      "1. 🍲 Dishes you can make",
      "These dishes have all their main ingredients in your list."
    );

    if (ready.length) {
      addDishList(readySection, ready, "ready");
    } else {
      const p = document.createElement("p");
      p.textContent =
        "No complete matches yet. Check the missing ingredients below.";
      readySection.appendChild(p);
    }

    // SECTION 2: dishes missing just one main ingredient.
    const nearlySection = addSection(
      "2. 🛒 Missing ingredients",
      "You're just one main ingredient away from making these dishes."
    );

    if (nearlyReady.length) {
      addDishList(nearlySection, nearlyReady, "nearly");
    } else {
      const p = document.createElement("p");
      p.textContent =
        "No dishes are just one main ingredient away at the moment.";
      nearlySection.appendChild(p);
    }

    // SECTION 3: additional ideas based on available ingredients.
    const suggestionsSection = addSection(
      "3. 💡 My suggestions",
      "Here are a few more ideas using some of your ingredients."
    );

    if (suggestions.length) {
      suggestions.forEach(dish =>
        addDishCard(suggestionsSection, dish, "suggestion")
      );
    } else {
      const p = document.createElement("p");
      p.textContent =
        "Add another ingredient to discover more dishes.";
      suggestionsSection.appendChild(p);
    }

    const reset = makeButton("Start a new search", resetSearch);
    reset.style.background = "#52685a";
    result.appendChild(reset);

    lastCounts = { ready: ready.length, nearly: nearlyReady.length };
    syncPicks();

    if (shouldScroll) {
      result.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
      });
    }
  }

  function resetSearch() {
    available = [];
    shown = new Set();
    lastSuggestions = null;

    const result = resultArea();
    result.replaceChildren();

    const message = document.createElement("p");
    message.textContent =
      "Let's start fresh! What ingredients do you have at home?";
    result.appendChild(message);

    lastCounts = null;
    syncPicks();

    input.value = "";
    input.placeholder = "Tell me what ingredients you have...";
    input.focus();
  }

  form.addEventListener("submit", event => {
    event.preventDefault();

    const question = input.value.trim().toLowerCase();

    if (!question) {
      input.focus();
      return;
    }

    if ([
      "start again",
      "new search",
      "clear ingredients",
      "clear search",
      "clear"
    ].includes(question)) {
      resetSearch();
      return;
    }

    const found = findIngredients(question);

    if (!found.length) {
      const result = resultArea();
      result.textContent =
        "I couldn't identify an ingredient. Try rice (arisi), tomato (thakkali), onion (vengayam), potato, dal (paruppu), garlic or ginger.";
      input.value = "";
      input.focus();
      return;
    }

    found.forEach(key => {
      if (!available.includes(key)) {
        available.push(key);
      }
    });

    try {
      renderSuggestions();
    } catch (error) {
      console.error("Enna Samayal error:", error);
      resultArea().textContent =
        "Sorry, something went wrong (" + error.message + "). Please press Start again or refresh the page.";
    }

    input.value = "";
    input.placeholder = "Tell me any other ingredients you have...";
    input.focus();
  });

  // Tap-to-pick panel: ingredient buttons and a "time I have" filter.
  const pickGroups = [
    ["🥕 Vegetables", ["tomato","onion","potato","carrot","beans","peas","cabbage","cauliflower","aubergine","okra","beetroot","spinach","capsicum","raw_banana","cucumber"]],
    ["🍚 Rice, dal, flours and tiffin", ["rice","lentils","chickpeas","rajma","dosa_batter","rava","vermicelli","poha","wheat_flour","gram_flour","bread","oats"]],
    ["🥚 Protein, dairy and coconut", ["egg","chicken","fish","paneer","curd","milk","coconut"]],
    ["🌶️ Masalas and flavourings", ["green_chilli","red_chilli","garlic","ginger","curry_leaves","mustard_seeds","cumin","black_pepper","tamarind","sambar_powder","rasam_powder","lemon","coriander","mint","peanuts","cashews","ghee","poppy_seeds"]]
  ];

  function buildPicks() {
    const panel = document.createElement("section");
    panel.className = "quick-picks";
    panel.style.cssText =
      "width:100%;margin-top:16px;padding:16px;background:white;" +
      "border:1px solid #dce8da;border-radius:14px;text-align:left;" +
      "color:#234b35;box-sizing:border-box;";

    const title = document.createElement("h3");
    title.textContent = "👋 What's in your kitchen today?";
    title.style.cssText = "margin:0 0 4px;color:#176b43;";

    const intro = document.createElement("p");
    intro.textContent =
      "Tap what you have (or type it above) and I'll suggest what to cook.";
    intro.style.margin = "0 0 12px";

    panel.append(title, intro);

    const styleToggle = (el, on) => {
      el.setAttribute("aria-pressed", on ? "true" : "false");
      el.style.cssText =
        "padding:8px 14px;border-radius:999px;font-weight:600;" +
        "cursor:pointer;border:1px solid #176b43;" +
        (on ? "background:#176b43;color:white;"
            : "background:white;color:#176b43;");
    };

    const pills = new Map();

    pickGroups.forEach(([name, keys], index) => {
      const details = document.createElement("details");
      details.open = index === 0;
      details.style.marginBottom = "8px";

      const summary = document.createElement("summary");
      summary.textContent = name;
      summary.style.cssText = "cursor:pointer;font-weight:600;padding:6px 0;";
      details.appendChild(summary);

      const wrap = document.createElement("div");
      wrap.style.cssText =
        "display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 4px;";

      keys.forEach(key => {
        const pill = document.createElement("button");
        pill.type = "button";
        pill.textContent = label(key);
        pill.addEventListener("click", () => {
          if (available.includes(key)) {
            const dropped = [key, ...(implies[key] || [])];
            available = available.filter(k => !dropped.includes(k));
          } else {
            available.push(key);
          }

          if (available.length) {
            renderSuggestions(false);
          } else {
            clearResults();
          }
        });
        pills.set(key, pill);
        wrap.appendChild(pill);
      });

      details.appendChild(wrap);
      panel.appendChild(details);
    });

    const timeRow = document.createElement("div");
    timeRow.style.cssText =
      "display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:10px;";

    const timeLabel = document.createElement("span");
    timeLabel.textContent = "⏱ Time I have:";
    timeLabel.style.fontWeight = "600";
    timeRow.appendChild(timeLabel);

    const timeButtons = [];

    [["Any time", null], ["15 min or less", 15], ["30 min or less", 30]]
      .forEach(([text, value]) => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = text;
        button.addEventListener("click", () => {
          maxMinutes = value;
          if (available.length) {
            renderSuggestions(false);
          } else {
            syncPicks();
          }
        });
        timeButtons.push([button, value]);
        timeRow.appendChild(button);
      });

    const partyButton = document.createElement("button");
    partyButton.type = "button";
    partyButton.textContent = "🎉 Party food only";
    partyButton.style.marginLeft = "6px";
    partyButton.addEventListener("click", () => {
      partyOnly = !partyOnly;
      if (available.length) {
        renderSuggestions(false);
      } else {
        syncPicks();
      }
    });
    timeRow.appendChild(partyButton);

    const surpriseButton = document.createElement("button");
    surpriseButton.type = "button";
    surpriseButton.textContent = "🎲 Surprise me";
    surpriseButton.style.cssText =
      "padding:8px 14px;border-radius:999px;font-weight:700;cursor:pointer;" +
      "border:1px solid #e8a317;background:#fff8e6;color:#7a4f05;margin-left:6px;";
    surpriseButton.addEventListener("click", () => {
      let pool = dishes
        .filter(dish => maxMinutes === null || minutesOf(dish) <= maxMinutes)
        .filter(dish => !partyOnly || dish.party);
      if (available.length) {
        const ready = pool.filter(dish => dish.main.every(key => available.includes(key)));
        const some = pool.filter(dish => dish.main.some(key => available.includes(key)));
        pool = ready.length ? ready : (some.length ? some : pool);
      }
      if (pool.length) renderRecipe(pool[Math.floor(Math.random() * pool.length)]);
    });
    timeRow.appendChild(surpriseButton);

    panel.appendChild(timeRow);

    const status = document.createElement("p");
    status.style.cssText = "margin:12px 0 0;font-weight:600;";

    const seeButton = makeButton("See my dishes ↓", () => {
      resultArea().scrollIntoView({ behavior: "smooth", block: "start" });
    });
    seeButton.style.display = "none";

    panel.append(status, seeButton);

    syncPicks = () => {
      pills.forEach((el, key) => styleToggle(el, available.includes(key)));
      timeButtons.forEach(([el, value]) => styleToggle(el, maxMinutes === value));
      styleToggle(partyButton, partyOnly);

      if (available.length && lastCounts) {
        status.textContent =
          "✅ " + lastCounts.ready + " ready to cook · 🛒 " +
          lastCounts.nearly + " need one more ingredient";
        seeButton.style.display = "inline-block";
      } else {
        status.textContent = "";
        seeButton.style.display = "none";
      }
    };

    syncPicks();
    form.insertAdjacentElement("afterend", panel);
  }

  buildPicks();

  console.log("Enna Samayal v6 loaded successfully.");
})();
