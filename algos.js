// ── Metadata ──────────────────────────────────────────────────────────
const CATEGORIES = {
  sort:   { label:'Sortowanie',    algos:['bubble'] },
  search: { label:'Wyszukiwanie',  algos:['linear','jump','binary','exponential','interpolation','fibonacci'] },
  charts: { label:'Wykresy',       algos:[] }
};

const ALGOS = {
  bubble: {
    title:'Sortowanie Bąbelkowe', cat:'sort',
    best:'O(n)', avg:'O(n²)', worst:'O(n²)', space:'O(1)',
    extraLabel:'Stabilny', extra:'TAK',
    desc:'Sortowanie bąbelkowe wielokrotnie przechodzi przez tablicę, porównując sąsiadujące elementy i zamieniając je miejscami gdy są w złej kolejności. Po każdym przejściu największy element „wypływa" na koniec jak bąbelek. Proste, ale nieefektywne dla dużych danych.',
    when:'✔ Małe tablice (do ~20 elementów).<br>✔ Gdy prostota implementacji ważniejsza niż wydajność.<br>✔ Cele dydaktyczne — idealny do nauki.<br>✘ Nie nadaje się dla dużych zbiorów danych — O(n²) jest zbyt wolne.',
    pseudo:`funkcja sortujBabelkowe(tab):
  n ← długość(tab)
  powtarzaj:
    zamiana ← fałsz
    dla j od 0 do n−2:
      jeśli tab[j] > tab[j+1]:
        zamień(tab[j], tab[j+1])
        zamiana ← prawda
    n ← n − 1
  dopóki zamiana = prawda
  zwróć tab`,
    legend:[['ld-cmp','Porównywane'],['ld-swap','Zamieniane'],['ld-sorted','Posortowane']]
  },
  linear: {
    title:'Wyszukiwanie Liniowe', cat:'search',
    best:'O(1)', avg:'O(n)', worst:'O(n)', space:'O(1)',
    extraLabel:'Wymaga sortowania', extra:'NIE',
    desc:'Wyszukiwanie liniowe sprawdza każdy element tablicy po kolei aż znajdzie szukany. Działa na dowolnej tablicy — posortowanej i nieposortowanej. Najprostszy możliwy algorytm wyszukiwania.',
    when:'✔ Mała tablica lub jednorazowe wyszukiwanie.<br>✔ Tablica nieposortowana — jedyna opcja bez sortowania.<br>✔ Wyszukiwanie w listach powiązanych.<br>✘ Duże posortowane tablice — lepsze O(log n) algorytmy.',
    pseudo:`funkcja szukajLiniowo(tab, cel):
  dla i od 0 do długość(tab)−1:
    jeśli tab[i] = cel:
      zwróć i      ← ZNALEZIONY ✓
  zwróć −1         ← NIE ZNALEZIONO ✗`,
    legend:[['ld-mid','Sprawdzany'],['ld-found','Znaleziony'],['ld-elim','Sprawdzony']]
  },
  jump: {
    title:'Wyszukiwanie Skokowe', cat:'search',
    best:'O(1)', avg:'O(√n)', worst:'O(√n)', space:'O(1)',
    extraLabel:'Wymaga sortowania', extra:'TAK',
    desc:'Wyszukiwanie skokowe działa na posortowanych tablicach. Zamiast sprawdzać każdy element, wykonuje skoki o √n elementów naprzód. Gdy znajdzie blok gdzie cel może być, przeszukuje go liniowo. Kompromis między liniowym a binarnym.',
    when:'✔ Posortowana tablica, gdy cofanie się jest kosztowne (np. taśmy magnetyczne).<br>✔ Gdy O(√n) wystarczy i chcemy prostszą implementację niż binarne.<br>✘ Dla losowego dostępu lepsze jest wyszukiwanie binarne O(log n).',
    pseudo:`funkcja szukajSkokowo(tab, cel):
  n ← długość(tab)
  krok ← ⌊√n⌋
  poprz ← 0
  dopóki tab[min(krok,n)−1] < cel:
    poprz ← krok
    krok ← krok + ⌊√n⌋
    jeśli poprz ≥ n: zwróć −1
  dopóki tab[poprz] < cel:
    poprz ← poprz + 1
    jeśli poprz = min(krok,n): zwróć −1
  jeśli tab[poprz] = cel: zwróć poprz
  zwróć −1`,
    legend:[['ld-jump','Blok skoku'],['ld-mid','Sprawdzany'],['ld-found','Znaleziony'],['ld-elim','Pominięty']]
  },
  binary: {
    title:'Wyszukiwanie Binarne', cat:'search',
    best:'O(1)', avg:'O(log n)', worst:'O(log n)', space:'O(1)',
    extraLabel:'Wymaga sortowania', extra:'TAK',
    desc:'Wyszukiwanie binarne dzieli przestrzeń poszukiwań na pół w każdym kroku. Porównuje element środkowy z celem i eliminuje połowę tablicy. Bardzo wydajny algorytm dla posortowanych tablic.',
    when:'✔ Posortowana tablica z losowym dostępem.<br>✔ Duże zbiory danych — O(log n) to np. 20 kroków dla miliona elementów.<br>✔ Dane równomiernie lub nierównomiernie rozłożone.<br>✘ Nie działa na tablicach nieposortowanych.',
    pseudo:`funkcja szukajBinarnie(tab, cel):
  L ← 0;  P ← długość(tab)−1
  dopóki L ≤ P:
    Śr ← ⌊(L+P)/2⌋
    jeśli tab[Śr] = cel: zwróć Śr   ← ✓
    jeśli tab[Śr] < cel: L ← Śr+1
    w przeciwnym razie:  P ← Śr−1
  zwróć −1                           ← ✗`,
    legend:[['ld-range','Zakres'],['ld-mid','Środek'],['ld-found','Znaleziony'],['ld-elim','Wyeliminowany']]
  },
  exponential: {
    title:'Wyszukiwanie Wykładnicze', cat:'search',
    best:'O(1)', avg:'O(log n)', worst:'O(log n)', space:'O(1)',
    extraLabel:'Wymaga sortowania', extra:'TAK',
    desc:'Wyszukiwanie wykładnicze najpierw wyznacza zakres przez podwajanie indeksu (1,2,4,8,16…) aż przekroczy szukaną wartość, potem stosuje wyszukiwanie binarne w tym zakresie. Bardzo dobre gdy szukany element jest blisko początku tablicy.',
    when:'✔ Nieograniczone lub bardzo duże tablice — zakres nie jest z góry znany.<br>✔ Element szukany jest blisko początku — faza wykładnicza jest szybka.<br>✔ Tablice posortowane z losowym dostępem.<br>✘ Gdy element jest na końcu — nie ma przewagi nad binarnym.',
    pseudo:`funkcja szukajWykladniczo(tab, cel):
  jeśli tab[0] = cel: zwróć 0
  i ← 1
  dopóki i < n  i  tab[i] ≤ cel:
    i ← i × 2           ← podwajamy indeks
  // wyszukiwanie binarne w zakresie
  zwróć szukajBinarnie(tab, i/2, min(i,n−1), cel)`,
    legend:[['ld-jump','Faza wykładnicza'],['ld-range','Zakres binarny'],['ld-mid','Środek'],['ld-found','Znaleziony']]
  },
  interpolation: {
    title:'Wyszukiwanie Interpolacyjne', cat:'search',
    best:'O(1)', avg:'O(log log n)', worst:'O(n)', space:'O(1)',
    extraLabel:'Wymaga sortowania', extra:'TAK',
    desc:'Wyszukiwanie interpolacyjne szacuje pozycję szukanego elementu na podstawie jego wartości — jak szukanie słowa w słowniku. Dla danych równomiernych osiąga O(log log n), ale dla nierównomiernych może być wolniejsze niż binarne.',
    when:'✔ Duże tablice z <strong>równomiernym rozkładem</strong> wartości.<br>✔ Gdy chcemy jeszcze szybszego wyszukiwania niż O(log n).<br>✘ Dane nierównomiernie rozłożone — może zejść do O(n).<br>✘ Gdy wartości są skupione lub mocno różne od siebie.',
    pseudo:`funkcja szukajInterpolacyjnie(tab, cel):
  L ← 0;  P ← długość(tab)−1
  dopóki L≤P i cel≥tab[L] i cel≤tab[P]:
    Pos ← L + ⌊((cel−tab[L])/(tab[P]−tab[L]))×(P−L)⌋
    jeśli tab[Pos] = cel: zwróć Pos  ← ✓
    jeśli tab[Pos] < cel: L ← Pos+1
    w przeciwnym razie:   P ← Pos−1
  zwróć −1`,
    legend:[['ld-range','Zakres'],['ld-mid','Pozycja (Pos)'],['ld-found','Znaleziony'],['ld-elim','Wyeliminowany']]
  },
  fibonacci: {
    title:'Wyszukiwanie Fibonacciego', cat:'search',
    best:'O(1)', avg:'O(log n)', worst:'O(log n)', space:'O(1)',
    extraLabel:'Wymaga sortowania', extra:'TAK',
    desc:'Wyszukiwanie Fibonacciego używa liczb Fibonacciego zamiast podziału na pół. Dzieli tablicę w proporcjach Fibonacciego. Unika dzielenia całkowitego, co było ważne na starszych procesorach. W praktyce podobne do binarnego.',
    when:'✔ Posortowane tablice gdy chcemy unikać operacji dzielenia.<br>✔ Procesory bez wydajnego dzielenia całkowitego (sprzęt wbudowany).<br>✔ Tablice gdzie dostęp jest kosztowny i wolimy mniejsze skoki.<br>✘ Nowoczesny sprzęt — wyszukiwanie binarne jest równie szybkie.',
    pseudo:`funkcja szukajFibonacci(tab, cel):
  wyznacz fib(m-2), fib(m-1), fib(m) ≥ n
  offset ← −1
  dopóki fib(m) > 1:
    i ← min(offset + fib(m-2), n−1)
    jeśli tab[i] < cel:
      fib(m)←fib(m-1); fib(m-1)←fib(m-2)
      fib(m-2)←fib(m)−fib(m-1); offset←i
    jeśli tab[i] > cel:
      fib(m)←fib(m-2); fib(m-1)←fib(m-1)−fib(m-2)
      fib(m-2)←fib(m)−fib(m-1)
    w przeciwnym razie: zwróć i     ← ✓
  zwróć −1`,
    legend:[['ld-range','Zakres'],['ld-mid','Sprawdzany'],['ld-found','Znaleziony'],['ld-elim','Wyeliminowany']]
  }
};

// ── Step generators ────────────────────────────────────────────────────

function makeBubbleSteps(arr) {
  const a=[...arr], n=a.length, steps=[], sortedFrom=n;
  const st=(lo,hi,mid2,sf)=>a.map((_,k)=>k>=sf?'sorted':k===lo||k===hi?mid2:k>sf?'sorted':'default');
  steps.push({values:[...a],states:a.map(()=>'default'),msg:`Tablica nieposortowana. Rozmiaru ${n}. Zaczynamy sortowanie bąbelkowe.`});
  for(let i=0;i<n-1;i++){
    let sw=false;
    for(let j=0;j<n-i-1;j++){
      const sf=n-i;
      const s1=a.map((_,k)=>k>=sf?'sorted':k===j||k===j+1?'comparing':'default');
      steps.push({values:[...a],states:s1,msg:`Przejście ${i+1}: porównujemy tab[${j}]=${a[j]} i tab[${j+1}]=${a[j+1]}.`});
      if(a[j]>a[j+1]){
        [a[j],a[j+1]]=[a[j+1],a[j]]; sw=true;
        const s2=a.map((_,k)=>k>=sf?'sorted':k===j||k===j+1?'swapping':'default');
        steps.push({values:[...a],states:s2,msg:`${a[j+1]} > ${a[j]} → zamieniamy! tab[${j}]↔tab[${j+1}].`});
      }
    }
    const sf2=n-i-1;
    steps.push({values:[...a],states:a.map((_,k)=>k>=sf2?'sorted':'default'),
      msg:`Koniec przejścia ${i+1}. Liczba ${a[sf2]} jest na pozycji ${sf2} — gotowa.`});
    if(!sw){
      steps.push({values:[...a],states:a.map(()=>'sorted'),
        msg:`✅ Brak zamian! Tablica posortowana po ${i+1} przejściach.`}); return steps;
    }
  }
  steps.push({values:[...a],states:a.map(()=>'sorted'),msg:`✅ Sortowanie zakończone!`});
  return steps;
}

function makeLinearSteps(arr,target){
  const steps=[];
  steps.push({states:arr.map(()=>'default'),msg:`Szukamy: ${target}. Sprawdzamy każdy element po kolei.`});
  for(let i=0;i<arr.length;i++){
    steps.push({states:arr.map((_,k)=>k<i?'elim':k===i?'mid':'default'),
      msg:`Sprawdzamy tab[${i}] = ${arr[i]}. ${arr[i]===target?'Pasuje!':arr[i]+' ≠ '+target+', dalej.'}`});
    if(arr[i]===target){
      steps.push({states:arr.map((_,k)=>k===i?'found':k<i?'elim':'default'),
        msg:`✅ Znaleziono! tab[${i}] = ${arr[i]}. Indeks: ${i}.`}); return steps;
    }
  }
  steps.push({states:arr.map(()=>'not-found'),msg:`❌ Nie znaleziono ${target}.`});
  return steps;
}

function makeJumpSteps(arr,target){
  const n=arr.length, step=Math.floor(Math.sqrt(n)), steps=[];
  steps.push({states:arr.map(()=>'default'),msg:`Skok o √${n} ≈ ${step} elementów. Szukamy: ${target}.`});
  let prev=0, curr=step;
  while(prev<n && arr[Math.min(curr,n)-1]<target){
    const end=Math.min(curr,n)-1;
    steps.push({states:arr.map((_,k)=>k<prev?'elim':k<=end?'jump-block':'default'),
      msg:`Blok [${prev}…${end}]: tab[${end}]=${arr[end]} < ${target} → skaczemy dalej.`});
    prev=curr; curr+=step;
  }
  if(prev>=n){
    steps.push({states:arr.map(()=>'not-found'),msg:`❌ Nie znaleziono ${target}.`}); return steps;
  }
  const blockEnd=Math.min(curr,n)-1;
  steps.push({states:arr.map((_,k)=>k<prev?'elim':k<=blockEnd?'in-range':'default'),
    msg:`Cel może być w bloku [${prev}…${blockEnd}]. Przeszukujemy liniowo.`});
  for(let i=prev;i<=Math.min(curr,n)-1;i++){
    steps.push({states:arr.map((_,k)=>k<prev||k>blockEnd?'elim':k===i?'mid':'in-range'),
      msg:`tab[${i}] = ${arr[i]}. ${arr[i]===target?'Pasuje!':arr[i]+' ≠ '+target}`});
    if(arr[i]===target){
      steps.push({states:arr.map((_,k)=>k===i?'found':'elim'),
        msg:`✅ Znaleziono! tab[${i}] = ${arr[i]}. Indeks: ${i}.`}); return steps;
    }
    if(arr[i]>target) break;
  }
  steps.push({states:arr.map(()=>'not-found'),msg:`❌ Nie znaleziono ${target}.`});
  return steps;
}

function makeBinarySteps(arr,target){
  const steps=[];
  const st=(L,H,mid,found,fail)=>arr.map((_,i)=>{
    if(fail) return 'not-found';
    if(i===found) return 'found';
    if(i===mid) return 'mid';
    if(i>=L&&i<=H) return 'in-range';
    return 'elim';
  });
  let L=0,H=arr.length-1;
  steps.push({L,H,mid:null,states:st(L,H,null,-1,false),
    msg:`Szukamy: ${target}. Zakres: [${L}, ${H}].`});
  while(L<=H){
    const mid=Math.floor((L+H)/2);
    steps.push({L,H,mid,states:st(L,H,mid,-1,false),
      msg:`Śr = ⌊(${L}+${H})/2⌋ = ${mid}. tab[${mid}] = ${arr[mid]}.`});
    if(arr[mid]===target){
      steps.push({L,H,mid,states:st(L,H,mid,mid,false),
        msg:`✅ Znaleziono! tab[${mid}] = ${arr[mid]}. Indeks: ${mid}.`}); return steps;
    } else if(arr[mid]<target){
      L=mid+1;
      steps.push({L,H,mid,states:st(L,H,null,-1,false),
        msg:`${arr[mid]} < ${target} → prawa połowa. Zakres: [${L}, ${H}].`});
    } else {
      H=mid-1;
      steps.push({L,H,mid,states:st(L,H,null,-1,false),
        msg:`${arr[mid]} > ${target} → lewa połowa. Zakres: [${L}, ${H}].`});
    }
  }
  steps.push({L,H,mid:null,states:st(0,-1,null,-1,true),
    msg:`❌ Nie znaleziono ${target}.`});
  return steps;
}

function makeExponentialSteps(arr,target){
  const n=arr.length, steps=[];
  steps.push({states:arr.map(()=>'default'),msg:`Szukamy: ${target}. Zaczynamy od i=1, podwajamy.`});
  if(arr[0]===target){
    steps.push({states:arr.map((_,k)=>k===0?'found':'default'),
      msg:`✅ Znaleziono na pozycji 0!`}); return steps;
  }
  let i=1;
  while(i<n && arr[i]<=target){
    steps.push({states:arr.map((_,k)=>k<i?'elim':k===i?'jump-block':'default'),
      msg:`i=${i}: tab[${i}]=${arr[i]} ≤ ${target} → podwajamy: i=${Math.min(i*2,n-1)}.`});
    i*=2;
  }
  const bL=Math.floor(i/2), bH=Math.min(i,n-1);
  steps.push({states:arr.map((_,k)=>k<bL?'elim':k<=bH?'in-range':'elim'),
    msg:`Zakres binarny: [${bL}, ${bH}]. Stosujemy wyszukiwanie binarne.`});
  let L=bL, H=bH;
  while(L<=H){
    const mid=Math.floor((L+H)/2);
    const st=arr.map((_,k)=>k<bL||k>bH?'elim':k===mid?'mid':'in-range');
    steps.push({states:st,msg:`Śr=${mid}, tab[${mid}]=${arr[mid]}.`});
    if(arr[mid]===target){
      const sf=arr.map((_,k)=>k===mid?'found':'elim');
      steps.push({states:sf,msg:`✅ Znaleziono! tab[${mid}]=${arr[mid]}. Indeks: ${mid}.`}); return steps;
    } else if(arr[mid]<target){ L=mid+1; } else { H=mid-1; }
  }
  steps.push({states:arr.map(()=>'not-found'),msg:`❌ Nie znaleziono ${target}.`});
  return steps;
}

function makeInterpolationSteps(arr,target){
  const steps=[];
  const st=(L,H,pos,found,fail)=>arr.map((_,i)=>{
    if(fail) return 'not-found';
    if(i===found) return 'found';
    if(i===pos) return 'mid';
    if(i>=L&&i<=H) return 'in-range';
    return 'elim';
  });
  let L=0,H=arr.length-1;
  steps.push({L,H,pos:null,states:st(L,H,null,-1,false),
    msg:`Szukamy: ${target}. Zakres: [${L}, ${H}].`});
  while(L<=H && target>=arr[L] && target<=arr[H]){
    if(arr[L]===arr[H]){
      if(arr[L]===target) steps.push({L,H,pos:L,states:st(L,H,L,L,false),msg:`✅ Znaleziono! Indeks: ${L}.`});
      else steps.push({states:st(0,-1,null,-1,true),msg:`❌ Nie znaleziono.`});
      return steps;
    }
    const pos=L+Math.floor(((target-arr[L])/(arr[H]-arr[L]))*(H-L));
    steps.push({L,H,pos,states:st(L,H,pos,-1,false),
      msg:`Pos=${L}+⌊((${target}−${arr[L]})/(${arr[H]}−${arr[L]}))×(${H}−${L})⌋=${pos}. tab[${pos}]=${arr[pos]}.`});
    if(arr[pos]===target){
      steps.push({L,H,pos,states:st(L,H,pos,pos,false),
        msg:`✅ Znaleziono! tab[${pos}]=${arr[pos]}. Indeks: ${pos}.`}); return steps;
    } else if(arr[pos]<target){
      L=pos+1;
      steps.push({L,H,pos,states:st(L,H,null,-1,false),
        msg:`${arr[pos]}<${target} → prawa część. Zakres: [${L},${H}].`});
    } else {
      H=pos-1;
      steps.push({L,H,pos,states:st(L,H,null,-1,false),
        msg:`${arr[pos]}>${target} → lewa część. Zakres: [${L},${H}].`});
    }
  }
  steps.push({states:st(0,-1,null,-1,true),msg:`❌ Nie znaleziono ${target}.`});
  return steps;
}

function makeFibonacciSteps(arr,target){
  const n=arr.length, steps=[];
  let fibM2=0,fibM1=1,fibM=1;
  while(fibM<n){fibM2=fibM1;fibM1=fibM;fibM=fibM1+fibM2;}
  let offset=-1;
  steps.push({states:arr.map(()=>'default'),
    msg:`Szukamy: ${target}. Fibonacci: fib(m)=${fibM}, fib(m-1)=${fibM1}, fib(m-2)=${fibM2}.`});
  while(fibM>1){
    const idx=Math.min(offset+fibM2,n-1);
    const curRange=arr.map((_,k)=>{
      const lo=Math.max(0,offset+1), hi=Math.min(offset+fibM,n-1);
      return k===idx?'mid':k>=lo&&k<=hi?'in-range':'elim';
    });
    steps.push({states:curRange,msg:`Sprawdzamy indeks ${idx}: tab[${idx}]=${arr[idx]}. fib=${fibM}.`});
    if(arr[idx]<target){
      fibM=fibM1;fibM1=fibM2;fibM2=fibM-fibM1;offset=idx;
      steps.push({states:arr.map((_,k)=>k<=idx?'elim':k<=Math.min(offset+fibM,n-1)?'in-range':'elim'),
        msg:`${arr[idx]}<${target} → idziemy w prawo. Nowe: fib=${fibM}.`});
    } else if(arr[idx]>target){
      fibM=fibM2;fibM1=fibM1-fibM2;fibM2=fibM-fibM1;
      steps.push({states:arr.map((_,k)=>k<idx&&k>offset?'in-range':k>=idx?'elim':'elim'),
        msg:`${arr[idx]}>${target} → idziemy w lewo. Nowe: fib=${fibM}.`});
    } else {
      steps.push({states:arr.map((_,k)=>k===idx?'found':'elim'),
        msg:`✅ Znaleziono! tab[${idx}]=${arr[idx]}. Indeks: ${idx}.`}); return steps;
    }
  }
  if(fibM1&&offset+1<n&&arr[offset+1]===target){
    steps.push({states:arr.map((_,k)=>k===offset+1?'found':'elim'),
      msg:`✅ Znaleziono! tab[${offset+1}]=${arr[offset+1]}. Indeks: ${offset+1}.`}); return steps;
  }
  steps.push({states:arr.map(()=>'not-found'),msg:`❌ Nie znaleziono ${target}.`});
  return steps;
}
