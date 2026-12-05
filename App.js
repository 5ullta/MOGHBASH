import React, { useMemo, useState } from "react";
import {
  SafeAreaView, View, Text, TextInput, Pressable, ScrollView,
  StyleSheet, StatusBar, Alert
} from "react-native";

const PURPLE = "#9B6BFF";
const WORDS = {
  "عام": ["مفتاح", "مظلة", "ساعة", "مرآة", "حقيبة", "مصباح"],
  "أماكن": ["مكتبة", "مطار", "شاطئ", "متحف", "حديقة", "مدرسة"],
  "أكل": ["منسف", "بيتزا", "كنافة", "برغر", "مقلوبة", "شاورما"],
  "مهن": ["طبيب", "مهندس", "معلم", "طيار", "مصور", "خباز"],
  "حيوانات": ["زرافة", "دلفين", "فيل", "نسر", "سلحفاة", "ثعلب"],
  "أشياء": ["مروحة", "قلم", "وسادة", "حذاء", "كاميرا", "كتاب"],
  "رياضة": ["كرة السلة", "سباحة", "تنس", "كرة القدم", "جمباز", "ركض"],
  "تقنية": ["هاتف", "روبوت", "سماعات", "حاسوب", "كاميرا", "طابعة"],
  "دول": ["الأردن", "اليابان", "البرازيل", "إيطاليا", "مصر", "كندا"],
  "طبيعة": ["قمر", "بركان", "غابة", "شلال", "صحراء", "ثلج"]
};
const CATEGORIES = Object.keys(WORDS);
const pick = a => a[Math.floor(Math.random() * a.length)];

export default function App() {
  const [screen, setScreen] = useState("home");
  const [count, setCount] = useState("5");
  const [impostorCount, setImpostorCount] = useState("1");
  const [namesText, setNamesText] = useState("لاعب 1، لاعب 2، لاعب 3، لاعب 4، لاعب 5");
  const [category, setCategory] = useState("عام");
  const [difficulty, setDifficulty] = useState("الضباب الخفيف");
  const [players, setPlayers] = useState([]);
  const [word, setWord] = useState("");
  const [cardIndex, setCardIndex] = useState(0);
  const [cardShown, setCardShown] = useState(false);
  const [votes, setVotes] = useState({});
  const [voteIndex, setVoteIndex] = useState(0);
  const [selected, setSelected] = useState([]);
  const [revealed, setRevealed] = useState(false);
  const [guess, setGuess] = useState({});
  const [scores, setScores] = useState({});
  const [round, setRound] = useState(1);

  const n = Math.max(4, Math.min(15, parseInt(count, 10) || 4));
  const m = Math.max(1, Math.min(n - 1, parseInt(impostorCount, 10) || 1));
  const actualImpostors = useMemo(() => players.filter(p => p.impostor).map(p => p.id), [players]);

  function startGame() {
    const names = namesText.split(/[,،\n]/).map(x => x.trim()).filter(Boolean).slice(0, n);
    while (names.length < n) names.push(`لاعب ${names.length + 1}`);
    const shuffled = [...Array(n).keys()].sort(() => Math.random() - 0.5);
    const bad = new Set(shuffled.slice(0, m));
    const secret = pick(WORDS[category] || WORDS["عام"]);
    const newPlayers = names.map((name, i) => ({
      id: String(i), name, impostor: bad.has(i), score: scores[String(i)] || 0
    }));
    setPlayers(newPlayers);
    setWord(secret);
    setCardIndex(0);
    setCardShown(false);
    setVotes({});
    setSelected([]);
    setRevealed(false);
    setGuess({});
    setScreen("cards");
  }

  function beginVoting() {
    setVotes({});
    setVoteIndex(0);
    setSelected([]);
    setScreen("vote");
  }

  function submitVotes() {
    if (selected.length !== m) {
      Alert.alert("اختيار غير مكتمل", `اختَر ${m} لاعب${m > 1 ? "ين" : "اً"} بالضبط.`);
      return;
    }
    const voter = players[voteIndex];
    const updatedVotes = { ...votes, [voter.id]: [...selected] };
    setVotes(updatedVotes);
    if (voteIndex < players.length - 1) {
      setVoteIndex(i => i + 1);
      setSelected([]);
      return;
    }
    const next = { ...scores };
    players.forEach(p => {
      const ballot = updatedVotes[p.id] || [];
      const correct = ballot.length === actualImpostors.length &&
        actualImpostors.every(id => ballot.includes(id)) &&
        ballot.every(id => actualImpostors.includes(id));
      if (!p.impostor && correct) next[p.id] = (next[p.id] || 0) + 10;
    });
    setScores(next);
    setRevealed(true);
    setScreen("reveal");
  }

  function finishGuesses() {
    const next = { ...scores };
    players.filter(p => p.impostor).forEach(p => {
      if ((guess[p.id] || "").trim().toLowerCase() === word.trim().toLowerCase()) {
        next[p.id] = (next[p.id] || 0) + 15;
      }
    });
    setScores(next);
    setScreen("results");
  }

  function nextRound() {
    setRound(r => r + 1);
    setScreen("setup");
  }

  function Pill({ label, active, onPress }) {
    return <Pressable onPress={onPress} style={[styles.pill, active && styles.pillActive]}>
      <Text style={[styles.pillText, active && styles.pillTextActive]}>{label}</Text>
    </Pressable>;
  }
  function Primary({ title, onPress, disabled=false }) {
    return <Pressable disabled={disabled} onPress={onPress} style={[styles.primary, disabled && {opacity:.4}]}>
      <Text style={styles.primaryText}>{title}</Text>
    </Pressable>;
  }
  function Header({ subtitle }) {
    return <View style={styles.header}>
      <Text style={styles.logoMark}>◉</Text>
      <Text style={styles.logo}>مِغبّش</Text>
      <Text style={styles.sub}>{subtitle || "M O G H B A S H"}</Text>
    </View>;
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor="#09070F" />
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        {screen === "home" && <>
          <Header subtitle="اللعبة تبدأ من هنا" />
          <View style={styles.hero}>
            <Text style={styles.heroTitle}>مين يعرف الكلمة؟</Text>
            <Text style={styles.muted}>بينكم لاعب أو أكثر خارج التغطية… اكتشفوهم قبل ما يكتشفوا السر.</Text>
          </View>
          <Primary title="ابدأ لعبة جديدة" onPress={() => setScreen("setup")} />
          <View style={styles.note}><Text style={styles.noteText}>نسخة تجريبية أولى • اللعب على تلفون واحد</Text></View>
        </>}

        {screen === "setup" && <>
          <Header subtitle={`الجولة ${round} • إعداد اللعبة`} />
          <Text style={styles.section}>عدد اللاعبين (4–15)</Text>
          <TextInput style={styles.input} keyboardType="number-pad" value={count}
            onChangeText={v => {setCount(v); setImpostorCount(String(Math.min(Math.max(1, parseInt(v)||1), Math.max(1,(parseInt(v)||4)-1))));}} />
          <Text style={styles.section}>أسماء اللاعبين (افصل بينهم بفاصلة)</Text>
          <TextInput style={[styles.input, styles.multiline]} multiline value={namesText} onChangeText={setNamesText} />
          <Text style={styles.section}>عدد الخارجين عن التغطية</Text>
          <View style={styles.row}>
            <Pill label="1" active={m===1} onPress={()=>setImpostorCount("1")} />
            <Pill label="2" active={m===2} onPress={()=>setImpostorCount("2")} />
            <Pill label="3" active={m===3} onPress={()=>setImpostorCount("3")} />
            <Pill label="تلقائي" active={false} onPress={()=>setImpostorCount(String(n>=10?3:n>=6?2:1))} />
          </View>
          <Text style={styles.section}>حزمة الكلمات</Text>
          <View style={styles.wrap}>{CATEGORIES.map(c=><Pill key={c} label={c} active={category===c} onPress={()=>setCategory(c)} />)}</View>
          <Text style={styles.section}>مستوى الصعوبة</Text>
          <View style={styles.wrap}>{["الضباب الخفيف","الضباب المتوسط","الضباب الكثيف","ما وراء الضباب"].map(d=><Pill key={d} label={d} active={difficulty===d} onPress={()=>setDifficulty(d)} />)}</View>
          <Text style={styles.muted}>الصعوبة هنا واجهة اختيار مبدئية؛ سيتم ربطها بتدرّج الكلمات لاحقًا.</Text>
          <Primary title="وزّع البطاقات السرية" onPress={startGame} />
          <Pressable onPress={()=>setScreen("home")}><Text style={styles.back}>رجوع</Text></Pressable>
        </>}

        {screen === "cards" && <>
          <Header subtitle="البطاقات السرية" />
          <Text style={styles.counter}>اللاعب {cardIndex+1} من {players.length}</Text>
          {!cardShown ? <View style={styles.secretCard}>
            <Text style={styles.cardEyebrow}>بطاقة سرية</Text>
            <Text style={styles.cardTitle}>هل أنت خارج التغطية؟</Text>
            <Text style={styles.muted}>مرّر الهاتف إلى {players[cardIndex]?.name} ثم اضغط لعرض بطاقته.</Text>
            <Primary title="اعرض بطاقتي" onPress={()=>setCardShown(true)} />
          </View> : <View style={styles.secretCard}>
            <Text style={styles.cardEyebrow}>{players[cardIndex]?.name}</Text>
            <Text style={styles.cardTitle}>{players[cardIndex]?.impostor ? "أنت خارج التغطية" : word}</Text>
            <Text style={styles.muted}>{players[cardIndex]?.impostor ? "حاول الاندماج واكتشاف الكلمة." : "احفظ الكلمة ولا تكشفها مباشرة."}</Text>
            <Primary title={cardIndex === players.length-1 ? "إخفاء البطاقة وبدء النقاش" : "إخفاء البطاقة وتمرير الهاتف"} onPress={()=>{
              if(cardIndex === players.length-1) {setCardShown(false); setScreen("discussion");}
              else {setCardIndex(i=>i+1); setCardShown(false);}
            }} />
          </View>}
        </>}

        {screen === "discussion" && <>
          <Header subtitle="مرحلة النقاش" />
          <Text style={styles.heroTitle}>ابدؤوا التلميحات!</Text>
          <Text style={styles.muted}>كل لاعب يعطي تلميحًا عن الكلمة بدون قولها. ناقشوا وحاولوا اكتشاف الخارجين عن التغطية.</Text>
          <View style={styles.note}><Text style={styles.noteText}>تذكير: لا تعرضوا البطاقات لبعضكم.</Text></View>
          <Primary title="انتقلوا إلى التصويت" onPress={beginVoting} />
        </>}

        {screen === "vote" && <>
          <Header subtitle="التصويت السري" />
          <Text style={styles.section}>دور التصويت: {players[voteIndex]?.name}</Text>
          <Text style={styles.muted}>مرّروا الهاتف لهذا اللاعب فقط. اختَر {m} لاعب/لاعبين. اختيارك الحالي: {selected.length} من {m}</Text>
          {players.map(p=><Pressable key={p.id} onPress={()=>{
            setSelected(old => old.includes(p.id) ? old.filter(x=>x!==p.id) : old.length<m ? [...old,p.id] : old);
          }} style={[styles.playerRow, selected.includes(p.id)&&styles.playerSelected]}>
            <Text style={styles.playerName}>{p.name}</Text>
            <Text style={styles.check}>{selected.includes(p.id)?"✓":"○"}</Text>
          </Pressable>)}
          <Primary title={voteIndex === players.length-1 ? "تأكيد آخر تصويت وكشف النتائج" : "تأكيد التصويت وتمرير الهاتف"} onPress={submitVotes} />
        </>}

        {screen === "reveal" && <>
          <Header subtitle="كشف الحقيقة" />
          <Text style={styles.heroTitle}>انكشفوا!</Text>
          {players.filter(p=>p.impostor).map(p=><View key={p.id} style={styles.revealCard}>
            <Text style={styles.cardTitle}>{p.name}</Text>
            <Text style={styles.purpleText}>خارج التغطية</Text>
            <Text style={styles.muted}>الكلمة السرية كانت: {word}</Text>
            <Text style={styles.sectionSmall}>فرصة التخمين الأخيرة</Text>
            <TextInput style={styles.input} placeholder="اكتب تخمينك" placeholderTextColor="#80788E"
              value={guess[p.id]||""} onChangeText={v=>setGuess(g=>({...g,[p.id]:v}))} />
          </View>)}
          <Text style={styles.muted}>كل لاعب عادي يحصل على 10 نقاط إذا اختار جميع الخارجين عن التغطية بشكل صحيح. وكل خارج عن التغطية يحصل على 15 نقطة إذا خمن الكلمة صح.</Text>
          <Primary title="احسب النقاط" onPress={finishGuesses} />
        </>}

        {screen === "results" && <>
          <Header subtitle="نتائج الجولة" />
          <Text style={styles.heroTitle}>الترتيب الحالي</Text>
          {[...players].sort((a,b)=>(scores[b.id]||0)-(scores[a.id]||0)).map((p,i)=><View key={p.id} style={styles.playerRow}>
            <Text style={styles.playerName}>{i+1}. {p.name}</Text>
            <Text style={styles.score}>{scores[p.id]||0} نقطة</Text>
          </View>)}
          <View style={styles.note}><Text style={styles.noteText}>الكلمة كانت: {word}</Text></View>
          <Primary title="جولة جديدة" onPress={nextRound} />
          <Pressable onPress={()=>{setRound(1);setScores({});setScreen("home");}}><Text style={styles.back}>إنهاء اللعبة</Text></Pressable>
        </>}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:{flex:1,backgroundColor:"#09070F"},
  container:{flexGrow:1,padding:22,paddingBottom:40},
  header:{alignItems:"center",marginTop:18,marginBottom:34},
  logoMark:{fontSize:46,color:PURPLE,textShadowColor:"#8B5CF6",textShadowRadius:18},
  logo:{fontSize:38,fontWeight:"900",color:"#F8F5FF",letterSpacing:1},
  sub:{color:"#A89ABF",fontSize:12,letterSpacing:2,marginTop:5},
  hero:{backgroundColor:"#151020",borderColor:"#39245B",borderWidth:1,borderRadius:22,padding:24,marginBottom:22},
  heroTitle:{fontSize:27,fontWeight:"900",color:"#F8F5FF",textAlign:"center",marginBottom:12},
  muted:{color:"#B6ADC4",fontSize:15,lineHeight:24,textAlign:"center",marginBottom:18},
  primary:{backgroundColor:PURPLE,borderRadius:15,padding:17,alignItems:"center",marginTop:14,marginBottom:12},
  primaryText:{color:"#10091B",fontSize:17,fontWeight:"900"},
  note:{borderWidth:1,borderColor:"#332342",backgroundColor:"#120D19",borderRadius:14,padding:15,marginTop:18},
  noteText:{color:"#BCA9D8",textAlign:"center",fontSize:14},
  section:{color:"#F0EAF9",fontSize:17,fontWeight:"800",marginTop:17,marginBottom:10},
  sectionSmall:{color:PURPLE,fontSize:15,fontWeight:"800",marginTop:15,marginBottom:8},
  input:{backgroundColor:"#17121F",borderColor:"#45315F",borderWidth:1,borderRadius:12,color:"#FFF",padding:14,fontSize:17},
  multiline:{minHeight:86,textAlignVertical:"top"},
  row:{flexDirection:"row",gap:9,flexWrap:"wrap"},
  wrap:{flexDirection:"row",flexWrap:"wrap",gap:8},
  pill:{borderWidth:1,borderColor:"#4B3A60",borderRadius:20,paddingVertical:10,paddingHorizontal:14,marginBottom:3},
  pillActive:{backgroundColor:"#382454",borderColor:PURPLE},
  pillText:{color:"#C8BED5",fontSize:14},
  pillTextActive:{color:"#FFF",fontWeight:"800"},
  back:{color:"#B9A4DA",textAlign:"center",padding:15,fontSize:16},
  counter:{color:PURPLE,textAlign:"center",fontSize:17,fontWeight:"800",marginBottom:16},
  secretCard:{backgroundColor:"#171020",borderColor:PURPLE,borderWidth:1,borderRadius:24,padding:24,marginTop:10,minHeight:270,justifyContent:"center"},
  cardEyebrow:{color:PURPLE,textAlign:"center",fontSize:15,fontWeight:"800",marginBottom:18},
  cardTitle:{color:"#FFF",fontSize:27,fontWeight:"900",textAlign:"center",marginBottom:12},
  playerRow:{backgroundColor:"#17121F",borderColor:"#382A49",borderWidth:1,borderRadius:13,padding:16,marginBottom:9,flexDirection:"row",justifyContent:"space-between",alignItems:"center"},
  playerSelected:{borderColor:PURPLE,backgroundColor:"#281B39"},
  playerName:{color:"#F4EFFA",fontSize:16,fontWeight:"700"},
  check:{color:PURPLE,fontSize:23,fontWeight:"900"},
  revealCard:{backgroundColor:"#171020",borderWidth:1,borderColor:"#68439A",borderRadius:18,padding:18,marginBottom:15},
  purpleText:{color:PURPLE,textAlign:"center",fontSize:17,fontWeight:"900",marginBottom:8},
  score:{color:"#D9C7FF",fontSize:16,fontWeight:"900"}
});
