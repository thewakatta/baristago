import type { Chapter, L } from './types';

const t = (en: string, tr: string): L => ({ en, tr });

export const COURSE: Chapter[] = [
  {
    id: 'espresso', title: t('Espresso bar', 'Espresso barı'), color: '#E4472B', dark: '#A92E17',
    lessons: [
      {
        id: 'beans', title: t('Meet the bean', 'Çekirdekle tanış'),
        steps: [
          { k: 'info', art: { icon: 'beans' }, title: t('Two beans, two characters', 'İki çekirdek, iki karakter'), body: t('Arabica is aromatic and a little fruity. Robusta is bitter, stronger, and has more caffeine.', 'Arabica aromatik ve hafif meyvemsidir. Robusta daha acı, daha sert ve daha kafeinlidir.') },
          { k: 'quiz', q: t('A guest wants something soft and aromatic. Which bean?', 'Misafir yumuşak ve aromatik bir kahve istiyor. Hangi çekirdek?'), options: [t('Arabica', 'Arabica'), t('Robusta', 'Robusta')], answer: 0, why: t('Arabica gives the softer, more aromatic cup.', 'Arabica daha yumuşak ve aromatik bir fincan verir.') },
          { k: 'info', art: { tool: 'grind', p: 0.6 }, title: t('Grind right before you brew', 'Demlemeden hemen önce öğüt'), body: t('Ground coffee loses aroma within minutes. Good bars grind each dose fresh.', 'Öğütülmüş kahve dakikalar içinde aroma kaybeder. İyi barlar her dozu taze öğütür.') },
          { k: 'order', q: t('From finest to coarsest grind', 'En inceden en kalına öğütüm'), items: [t('Turkish coffee', 'Türk kahvesi'), t('Espresso', 'Espresso'), t('Pour-over', 'V60 filtre'), t('French press', 'French press')] },
          { k: 'quiz', q: t('When should you grind?', 'Kahveyi ne zaman öğütmelisin?'), options: [t('In the morning, for the whole day', 'Sabah, bütün gün için'), t('Right before brewing', 'Demlemeden hemen önce'), t('The night before', 'Bir gece önce')], answer: 1, why: t('Fresh grounds keep their aroma.', 'Taze öğütülen kahve aromasını korur.') },
        ],
      },
      {
        id: 'dose', title: t('Dose and tamp', 'Dozla ve tampla'),
        steps: [
          { k: 'info', art: { tool: 'grind', p: 0.65 }, title: t('18 grams, every time', 'Her seferinde 18 gram'), body: t('The portafilter holds the coffee. Same dose, same taste. Hold the button and let go at the green zone.', 'Portafiltre kahveyi tutar. Aynı doz, aynı tat demek. Butona basılı tut, yeşil bölgede bırak.') },
          { k: 'gauge', tool: 'grind' },
          { k: 'info', art: { tool: 'tamp', p: 0.5 }, title: t('Now press it flat', 'Şimdi düz bastır'), body: t('Tamping packs the coffee so water flows evenly. If the surface is tilted, water rushes through the thin side.', 'Tamplamak kahveyi sıkıştırır, su eşit akar. Yüzey eğikse su ince taraftan kaçar.') },
          { k: 'gauge', tool: 'tamp' },
          { k: 'quiz', q: t('What matters most when tamping?', 'Tamplarken en önemli şey nedir?'), options: [t('Pressing as hard as you can', 'Olabildiğince sert bastırmak'), t('A flat, level surface', 'Düz ve dengeli bir yüzey'), t('Tamping three times', 'Üç kez tamplamak')], answer: 1, why: t('Level beats force. A flat puck extracts evenly.', 'Denge güçten önemlidir. Düz yüzey eşit demlenir.') },
        ],
      },
      {
        id: 'shot', title: t('Pull a shot', 'Shot çek'),
        steps: [
          { k: 'info', art: { tool: 'shot', p: 0.6 }, title: t('The 1 to 2 rule', '1’e 2 kuralı'), body: t('18 g of coffee gives about 36 g of espresso in 25 to 30 seconds. That’s your starting point.', '18 g kahveden 25–30 saniyede yaklaşık 36 g espresso çıkar. Başlangıç noktan bu.') },
          { k: 'gauge', tool: 'shot' },
          { k: 'quiz', q: t('You put in 20 g. How much espresso is a 1 to 2 shot?', '20 g kahve koydun. 1’e 2 oranında kaç gram espresso çıkar?'), options: [t('20 g', '20 g'), t('40 g', '40 g'), t('60 g', '60 g')], answer: 1, why: t('Double the dose: 40 g.', 'Dozun iki katı: 40 g.') },
          { k: 'order', q: t('Make an espresso, start to finish', 'Baştan sona espresso hazırla'), items: [t('Grind 18 g', '18 g öğüt'), t('Level and tamp', 'Düzle ve tampla'), t('Lock in the portafilter', 'Portafiltreyi tak'), t('Start the pump', 'Pompayı başlat'), t('Stop at 36 g', '36 g’da durdur')] },
          { k: 'gauge', tool: 'shot', blind: true },
        ],
      },
      {
        id: 'taste', title: t('Fix the taste', 'Tadı düzelt'),
        steps: [
          { k: 'info', art: { drink: 'espresso' }, title: t('Your tongue is a tool', 'Dilin bir alettir'), body: t('Sour means the water took too little. Bitter means it took too much. You steer with the grinder.', 'Ekşiyse su az tat aldı. Acıysa fazla aldı. Direksiyon değirmendedir.') },
          { k: 'quiz', q: t('The shot took 14 seconds and tastes sour. What now?', 'Shot 14 saniyede aktı ve ekşi. Ne yaparsın?'), options: [t('Grind finer', 'Daha ince öğüt'), t('Grind coarser', 'Daha kalın öğüt'), t('Add sugar', 'Şeker ekle')], answer: 0, why: t('Finer coffee slows the water, so it extracts more.', 'İnce öğütüm suyu yavaşlatır, daha çok tat alınır.') },
          { k: 'quiz', q: t('45 seconds, dark drips, bitter. What now?', '45 saniye, koyu damlalar, acı tat. Ne yaparsın?'), options: [t('Grind finer', 'Daha ince öğüt'), t('Tamp harder', 'Daha sert tampla'), t('Grind coarser', 'Daha kalın öğüt')], answer: 2, why: t('Coarser coffee lets water through faster.', 'Kalın öğütümde su daha hızlı geçer.') },
          { k: 'quiz', q: t('You change the grind. What else should you change?', 'Öğütümü değiştirdin. Başka neyi değiştirmelisin?'), options: [t('The dose as well', 'Dozu da'), t('Nothing. One thing at a time', 'Hiçbir şeyi. Her seferinde tek şey'), t('The water as well', 'Suyu da')], answer: 1, why: t('Change one thing, taste, then decide.', 'Tek şeyi değiştir, tat, sonra karar ver.') },
          { k: 'gauge', tool: 'shot', blind: true },
        ],
      },
      {
        id: 'americano', title: t('Espresso and americano', 'Espresso ve americano'),
        steps: [
          { k: 'info', art: { drink: 'americano' }, title: t('Water first', 'Önce su'), body: t('For an americano, pour espresso over 120 ml of hot water. The crema stays on top.', 'Americano için espressoyu 120 ml sıcak suyun üstüne dök. Krema üstte kalır.') },
          { k: 'build', drink: 'americano' },
          { k: 'gauge', tool: 'grind', blind: true },
          { k: 'gauge', tool: 'tamp', blind: true },
          { k: 'gauge', tool: 'shot', blind: true },
          { k: 'build', drink: 'americano', blind: true },
        ],
      },
    ],
  },
  {
    id: 'milk', title: t('Milk station', 'Süt istasyonu'), color: '#0B7F8A', dark: '#06565E',
    lessons: [
      {
        id: 'steam', title: t('Silky milk', 'İpeksi süt'),
        steps: [
          { k: 'info', art: { tool: 'stretch', p: 0.3 }, title: t('Two moves: air, then heat', 'İki hamle: önce hava, sonra ısı'), body: t('Start with cold milk. Add air while it’s cool, then sink the tip and spin the milk as it heats.', 'Soğuk sütle başla. Süt soğukken hava ver, sonra ucu batırıp döndürerek ısıt.') },
          { k: 'gauge', tool: 'stretch' },
          { k: 'gauge', tool: 'steam' },
          { k: 'quiz', q: t('Why stop before 70 °C?', 'Neden 70 °C’den önce durmalısın?'), options: [t('The jug would melt', 'Sürahi erir'), t('Milk loses its sweetness', 'Süt tatlılığını kaybeder'), t('It saves electricity', 'Elektrik tasarrufu için')], answer: 1, why: t('Past 70 °C milk tastes cooked and flat.', '70 °C’den sonra süt pişmiş ve yavan bir tat alır.') },
          { k: 'order', q: t('Steam a jug of milk', 'Bir sürahi süt köpürt'), items: [t('Pour cold milk', 'Soğuk süt koy'), t('Purge the steam wand', 'Buhar çubuğunu boşalt'), t('Add air', 'Hava ver'), t('Spin and heat to 60 °C', 'Döndürerek 60 °C’ye ısıt'), t('Wipe the wand', 'Çubuğu sil')] },
        ],
      },
      {
        id: 'latte', title: t('Latte', 'Latte'),
        steps: [
          { k: 'info', art: { drink: 'latte' }, title: t('The soft one', 'Yumuşak olan'), body: t('One espresso, plenty of milk, a thin layer of foam. Fill up to each line.', 'Bir espresso, bol süt, ince bir köpük. Her çizgiye kadar doldur.') },
          { k: 'build', drink: 'latte' },
          { k: 'gauge', tool: 'steam', blind: true },
          { k: 'build', drink: 'latte', blind: true },
        ],
      },
      {
        id: 'cappuccino', title: t('Cappuccino', 'Cappuccino'),
        steps: [
          { k: 'info', art: { drink: 'cappuccino' }, title: t('Milk and foam, half and half', 'Yarı süt, yarı köpük'), body: t('A cappuccino is smaller than a latte and has as much foam as milk.', 'Cappuccino latte’den küçüktür ve süt kadar köpüğü vardır.') },
          { k: 'build', drink: 'cappuccino' },
          { k: 'gauge', tool: 'stretch', blind: true },
          { k: 'quiz', q: t('Which one has more foam?', 'Hangisinde daha çok köpük var?'), options: [t('Latte', 'Latte'), t('Cappuccino', 'Cappuccino'), t('Flat white', 'Flat white')], answer: 1, why: t('Cappuccino is the foamy one.', 'Köpüklü olan cappuccinodur.') },
          { k: 'build', drink: 'cappuccino', blind: true },
        ],
      },
      {
        id: 'flatwhite', title: t('Flat white', 'Flat white'),
        steps: [
          { k: 'info', art: { drink: 'flatwhite' }, title: t('Same espresso, less milk', 'Aynı espresso, daha az süt'), body: t('With less milk the coffee tastes stronger. The foam is only a thin, shiny film.', 'Süt azaldıkça kahve öne çıkar. Köpüğü ince, parlak bir tabakadır.') },
          { k: 'build', drink: 'flatwhite' },
          { k: 'quiz', q: t('“Like a latte, but I want to taste the coffee.” You suggest', '“Latte gibi ama kahvesini hissedeyim.” Ne önerirsin?'), options: [t('Flat white', 'Flat white'), t('A bigger latte', 'Daha büyük latte'), t('Hot milk', 'Sıcak süt')], answer: 0, why: t('Smaller cup, same coffee, stronger taste.', 'Küçük fincan, aynı kahve, daha belirgin tat.') },
          { k: 'build', drink: 'flatwhite', blind: true },
        ],
      },
      {
        id: 'macchiato', title: t('Macchiato', 'Macchiato'),
        steps: [
          { k: 'info', art: { drink: 'macchiato' }, title: t('A stain of foam', 'Bir leke köpük'), body: t('Macchiato is Italian for “stained”. A spoon of foam on an espresso, nothing more.', 'Macchiato İtalyancada “lekeli” demek. Espressonun üstüne bir kaşık köpük, o kadar.') },
          { k: 'build', drink: 'macchiato' },
          { k: 'build', drink: 'latte', blind: true },
          { k: 'build', drink: 'cappuccino', blind: true },
          { k: 'build', drink: 'macchiato', blind: true },
        ],
      },
    ],
  },
  {
    id: 'slow', title: t('Cezve and filter', 'Cezve ve filtre'), color: '#7A3FA0', dark: '#54286F',
    lessons: [
      {
        id: 'cezve', title: t('Turkish coffee', 'Türk kahvesi'),
        steps: [
          { k: 'info', art: { tool: 'cezve', p: 0.75 }, title: t('Slow fire, thick foam', 'Kısık ateş, bol köpük'), body: t('About 7 g of powder-fine coffee per cup of cold water. Stir at the start, then leave it alone.', 'Bir fincan soğuk suya yaklaşık 7 g pudra gibi kahve. Başta karıştır, sonra elleme.') },
          { k: 'order', q: t('Cook it the right way', 'Doğru sırayla pişir'), items: [t('Measure cold water with the cup', 'Fincanla soğuk su ölç'), t('Add coffee and sugar', 'Kahve ve şekeri ekle'), t('Stir well', 'İyice karıştır'), t('Cook on low heat', 'Kısık ateşte pişir'), t('Share out the foam, then pour', 'Köpüğü paylaştır, sonra dök')] },
          { k: 'gauge', tool: 'cezve' },
          { k: 'quiz', q: t('When does sugar go in?', 'Şeker ne zaman eklenir?'), options: [t('After serving', 'Servisten sonra'), t('At the start, before heating', 'Başta, ısıtmadan önce'), t('When it foams', 'Köpürünce')], answer: 1, why: t('Stirring later would break the foam. Ask the guest first.', 'Sonradan karıştırmak köpüğü bozar. Önce misafire sor.') },
          { k: 'gauge', tool: 'cezve', blind: true },
        ],
      },
      {
        id: 'v60', title: t('Pour-over', 'V60 filtre'),
        steps: [
          { k: 'info', art: { tool: 'v60', p: 0.5 }, title: t('Patience in a cone', 'Konide sabır'), body: t('15 g of coffee, 250 g of water just off the boil, about 3 minutes. Rinse the paper first.', '15 g kahve, kaynamadan yeni inmiş 250 g su, yaklaşık 3 dakika. Önce kâğıdı ıslat.') },
          { k: 'gauge', tool: 'bloom' },
          { k: 'gauge', tool: 'v60' },
          { k: 'quiz', q: t('Why wait after the first pour?', 'İlk dökmeden sonra neden beklenir?'), options: [t('To cool the water', 'Su soğusun diye'), t('To let gas escape', 'Gaz çıksın diye'), t('To dry the paper', 'Kâğıt kurusun diye')], answer: 1, why: t('Fresh coffee holds gas that pushes water away.', 'Taze kahvedeki gaz suyu iter.') },
          { k: 'order', q: t('Pour-over, step by step', 'Adım adım V60'), items: [t('Rinse the paper', 'Kâğıdı ıslat'), t('Add 15 g of coffee', '15 g kahve koy'), t('Bloom with 30 g of water', '30 g suyla ön demle'), t('Wait 30 seconds', '30 saniye bekle'), t('Pour up to 250 g', '250 g’a kadar dök')] },
        ],
      },
      {
        id: 'clean', title: t('Clean bar, kind bar', 'Temiz bar, nazik bar'),
        steps: [
          { k: 'info', art: { tool: 'stretch', p: 0.1 }, title: t('Wipe, purge, repeat', 'Sil, boşalt, tekrarla'), body: t('Milk dries on the wand in seconds. Wipe it and let out a burst of steam after every jug.', 'Süt çubukta saniyeler içinde kurur. Her sürahiden sonra sil ve biraz buhar ver.') },
          { k: 'quiz', q: t('Half a jug of steamed milk is left. What do you do?', 'Yarım sürahi köpürtülmüş süt kaldı. Ne yaparsın?'), options: [t('Steam it again', 'Tekrar köpürtürüm'), t('Pour it away, use less next time', 'Dökerim, sonra daha az koyarım'), t('Put it back in the bottle', 'Şişeye geri koyarım')], answer: 1, why: t('Reheated milk is unsafe to keep and won’t foam well.', 'Tekrar ısıtılan süt hem sağlıksızdır hem iyi köpürmez.') },
          { k: 'quiz', q: t('A guest says they’re allergic to milk. What do you do?', 'Misafir süte alerjisi olduğunu söyledi. Ne yaparsın?'), options: [t('Use the same jug, rinsed', 'Aynı sürahiyi çalkalayıp kullanırım'), t('Clean tools, and tell them what’s in it', 'Temiz ekipman kullanır, içeriği söylerim'), t('Say a little milk is fine', 'Az süt bir şey yapmaz derim')], answer: 1, why: t('Traces can cause a reaction. Be honest about shared equipment.', 'Kalıntı bile tepki yapabilir. Ortak ekipman varsa açıkça söyle.') },
          { k: 'quiz', q: t('A guest says the coffee is too bitter.', 'Misafir kahvenin çok acı olduğunu söylüyor.'), options: [t('Explain that they’re wrong', 'Yanıldığını anlatırım'), t('Apologise and make a new one', 'Özür diler, yenisini yaparım'), t('Offer sugar and move on', 'Şeker verip geçerim')], answer: 1, why: t('Remake it, then check your grind.', 'Yenisini yap, sonra öğütümünü kontrol et.') },
        ],
      },
      {
        id: 'final', title: t('Barista exam', 'Barista sınavı'),
        steps: [
          { k: 'gauge', tool: 'grind', blind: true },
          { k: 'gauge', tool: 'tamp', blind: true },
          { k: 'gauge', tool: 'shot', blind: true },
          { k: 'gauge', tool: 'stretch', blind: true },
          { k: 'gauge', tool: 'steam', blind: true },
          { k: 'build', drink: 'cappuccino', blind: true },
          { k: 'build', drink: 'flatwhite', blind: true },
          { k: 'gauge', tool: 'cezve', blind: true },
          { k: 'quiz', q: t('Sour and fast. First fix?', 'Ekşi ve hızlı aktı. İlk düzeltme?'), options: [t('Coarser grind', 'Daha kalın öğütüm'), t('Finer grind', 'Daha ince öğütüm'), t('Hotter milk', 'Daha sıcak süt')], answer: 1, why: t('Finer slows it down.', 'İnce öğütüm akışı yavaşlatır.') },
        ],
      },
    ],
  },
];

export const LESSONS = COURSE.flatMap((c) => c.lessons.map((l) => ({ ...l, chapter: c })));
export const findLesson = (id: string) => LESSONS.find((l) => l.id === id);
