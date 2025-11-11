import React, {useState, useRef, useEffect} from 'react';
import { StyleSheet, Text, View, TouchableOpacity, TextInput, FlatList, KeyboardAvoidingView, Platform } from 'react-native';
import { AdMobBanner, AdMobInterstitial, setTestDeviceIDAsync } from 'expo-ads-admob';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';

const Stack = createNativeStackNavigator();

// Replace with your AdMob IDs. Use test IDs while testing.
const BANNER_ID = 'ca-app-pub-3940256099942544/6300978111';
const INTERSTITIAL_ID = 'ca-app-pub-3940256099942544/1033173712';

function LandingScreen({navigation}){
  return (
    <View style={styles.container}>
      <Text style={styles.title}>MindEase</Text>
      <Text style={styles.subtitle}>Private mental wellness chatbot for employees</Text>

      <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('Chat')}>
        <Text style={styles.buttonText}>Try Chatbot</Text>
      </TouchableOpacity>

      <TouchableOpacity style={[styles.button, styles.secondary]} onPress={() => navigation.navigate('About')}>
        <Text style={styles.buttonText}>About</Text>
      </TouchableOpacity>

      <View style={{marginTop:20}}>
        <AdMobBanner
          bannerSize="smartBanner"
          adUnitID={BANNER_ID}
          servePersonalizedAds // true or false
          onDidFailToReceiveAdWithError={(e) => console.log(e)}
        />
      </View>

      <StatusBar style="auto"/>
    </View>
  );
}

function AboutScreen(){
  return (
    <View style={styles.container}>
      <Text style={styles.title}>About MindEase</Text>
      <Text style={styles.paragraph}>MindEase provides anonymous, text-first mental health exercises and a CBT-style chatbot to help employees manage stress. This is a prototype; replace/adapt content for production use.</Text>
    </View>
  );
}

function ChatScreen(){
  const [messages, setMessages] = useState([
    {id:'1', from:'bot', text:'Hi — I am MindEase. How are you feeling today? (good / okay / bad)'}
  ]);
  const [input, setInput] = useState('');

  useEffect(() => {
    // set test device for AdMob
    setTestDeviceIDAsync('EMULATOR');
    (async () => {
      try{
        await AdMobInterstitial.setAdUnitID(INTERSTITIAL_ID);
      }catch(e){console.log('admob init err', e)}
    })();
  },[]);

  const sendMessage = (text) => {
    if(!text.trim()) return;
    const userMsg = {id:Date.now().toString(), from:'user', text};
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    // simple deterministic CBT-like bot logic
    setTimeout(()=>{
      const botReply = generateBotReply(text.toLowerCase());
      const botMsg = {id:(Date.now()+1).toString(), from:'bot', text:botReply};
      setMessages(prev => [...prev, botMsg]);
      // show interstitial ad occasionally
      if(Math.random() < 0.2){
        showInterstitial();
      }
    }, 700);
  }

  const showInterstitial = async () => {
    try{
      await AdMobInterstitial.requestAdAsync({ servePersonalizedAds: true });
      await AdMobInterstitial.showAdAsync();
    }catch(e){console.log('interstitial err', e)}
  }

  return (
    <KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.chatContainer}>
        <FlatList
          data={messages}
          keyExtractor={item => item.id}
          renderItem={({item}) => (
            <View style={[styles.bubble, item.from==='user' ? styles.userBubble : styles.botBubble]}>
              <Text style={item.from==='user' ? styles.userText : styles.botText}>{item.text}</Text>
            </View>
          )}
        />
      </View>

      <View style={styles.inputRow}>
        <TextInput style={styles.input} placeholder="Type your message" value={input} onChangeText={setInput} onSubmitEditing={() => sendMessage(input)} />
        <TouchableOpacity style={styles.sendButton} onPress={() => sendMessage(input)}>
          <Text style={{color:'#fff'}}>Send</Text>
        </TouchableOpacity>
      </View>

      <View style={{padding:8}}>
        <AdMobBanner
          bannerSize="fullBanner"
          adUnitID={BANNER_ID}
          servePersonalizedAds
          onDidFailToReceiveAdWithError={(e) => console.log(e)}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

function generateBotReply(input){
  if(input.includes('good') || input.includes('fine') || input.includes('great')){
    return "That's wonderful to hear. Would you like a 2-minute breathing exercise to keep this positive momentum? (yes / no)";
  }
  if(input.includes('okay') || input.includes('ok')){
    return 'Thanks for sharing. On a scale of 1-10, how would you rate your stress right now?';
  }
  if(input.includes('bad') || input.includes('sad') || input.includes('depressed')){
    return "I'm sorry you're feeling that way. Try a short grounding exercise: name 5 things you can see, 4 things you can touch.";
  }
  if(input.includes('yes') && input.includes('breath')) return 'Great — inhale slowly for 4 counts, hold for 4, exhale for 6. Repeat this 5 times.';
  if(input.match(/^[0-9]$|^[1-9][0-9]$/)){
    return 'Got it. Thank you. Remember small steps help. Would you like a short tip to manage stress? (yes/no)';
  }
  if(input.includes('help') || input.includes('suicide') || input.includes('kill myself')){
    return 'If you are in immediate danger, please contact local emergency services. Would you like resources to contact a counselor? (yes/no)';
  }
  // default small talk
  const fallback = [
    'Tell me more about that.',
    'When did you first notice this?',
    'What usually helps you feel better?',
    'I hear you — do you want a short breathing exercise?'
  ];
  return fallback[Math.floor(Math.random()*fallback.length)];
}

export default function App(){
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Landing">
        <Stack.Screen name="Landing" component={LandingScreen} options={{headerShown:false}} />
        <Stack.Screen name="Chat" component={ChatScreen} options={{title:'MindEase Chat'}} />
        <Stack.Screen name="About" component={AboutScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: { flex:1, alignItems:'center', justifyContent:'center', padding:20 },
  title: { fontSize:36, fontWeight:'700', marginBottom:8 },
  subtitle: { fontSize:16, color:'#666', marginBottom:20, textAlign:'center' },
  button: { backgroundColor:'#2563EB', paddingVertical:12, paddingHorizontal:20, borderRadius:10, marginBottom:10 },
  secondary: { backgroundColor:'#4B5563' },
  buttonText: { color:'#fff', fontWeight:'600' },
  paragraph: { fontSize:16, color:'#333', textAlign:'left' },
  chatContainer: { flex:1, padding:12 },
  bubble: { marginVertical:6, padding:12, borderRadius:12, maxWidth:'80%' },
  userBubble: { backgroundColor:'#2563EB', alignSelf:'flex-end', borderBottomRightRadius:0 },
  botBubble: { backgroundColor:'#E5E7EB', alignSelf:'flex-start', borderBottomLeftRadius:0 },
  userText: { color:'#fff' },
  botText: { color:'#111' },
  inputRow: { flexDirection:'row', padding:8, alignItems:'center', borderTopWidth:1, borderColor:'#eee' },
  input: { flex:1, backgroundColor:'#fff', padding:10, borderRadius:8, borderWidth:1, borderColor:'#ddd' },
  sendButton: { backgroundColor:'#2563EB', padding:10, marginLeft:8, borderRadius:8 }
});
