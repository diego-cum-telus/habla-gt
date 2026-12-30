import { scoreAnswers } from './logic';
import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StatusBar, Text, View, StyleSheet } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Feather } from '@expo/vector-icons';
import Svg, { Circle, Path } from 'react-native-svg';
import seed from './seed.json';

const key = 'habla-gt:practice:1';
const purple = '#5332bd',
  ink = '#251c48',
  lemon = '#ffde70',
  paper = '#f6f4ff';
const initial = { answers: [], best: 0 };

function Bird() {
  return (
    <Svg width={98} height={112} viewBox="0 0 98 112">
      <Path fill="#116b64" d="M42 51Q7 65 7 112H82L75 66Z" />
      <Path fill="#f77b59" d="M58 58Q81 68 81 112H39L33 72Z" />
      <Path
        fill="#56dba8"
        d="M13 25Q-2 17 7 9Q16 5 26 15Q20 0 33 2Q38 2 41 12C84 5 90 61 64 72Q34 88 10 66Q19 57 13 49Q8 42 13 25Z"
      />
      <Path fill="#188d72" d="M3 110Q5 60 36 65Q55 86 3 110Z" />
      <Circle cx={58} cy={38} r={17} fill="#fff" />
      <Circle cx={63} cy={36} r={8} fill={ink} />
      <Circle cx={65} cy={33} r={2.6} fill="#fff" />
      <Path d="M69 46Q93 43 96 62Q78 59 64 55Z" fill={lemon} />
      <Path d="M66 58L86 63Q72 76 66 58Z" fill="#ffab3d" />
      <Path d="M30 49L34 53M37 50L41 54" stroke="#178571" strokeWidth={3} strokeLinecap="round" />
    </Svg>
  );
}

function Practice() {
  const [score, setScore] = useState(null);
  const [error, setError] = useState(false);
  const [review, setReview] = useState(false);
  useEffect(() => {
    AsyncStorage.getItem(key)
      .then((raw) => setScore(raw ? JSON.parse(raw) : initial))
      .catch(() => {
        setError(true);
        setScore(initial);
      });
  }, []);
  function save(next) {
    setScore(next);
    AsyncStorage.setItem(key, JSON.stringify(next)).catch(() => setError(true));
  }
  if (!score) return null;
  const { answers, best } = score;
  const complete = answers.length === seed.length && !score.feedback;
  const i = answers.length - Number(!!score.feedback);
  const question = seed[i];
  const hits = scoreAnswers(answers, seed);
  const choices = [
    ...new Set(
      seed
        .slice(i)
        .concat(seed.slice(0, i))
        .map((q) => q.detail),
    ),
  ].slice(0, 3);
  // Rotate the correct answer across the available positions.
  const correctIndex = (i * 2 + 1) % choices.length;
  choices.splice(correctIndex, 0, choices.shift());
  const correct = score.feedback && answers[i] === question.detail;
  function choose(value) {
    if (score.feedback) return;
    const count = hits + Number(value === question.detail);
    save({ answers: [...answers, value], feedback: true, best: Math.max(best, count) });
  }
  function button(label, action) {
    return (
      <Pressable accessibilityRole="button" style={s.button} onPress={action}>
        <Text style={s.action}>{label}</Text>
      </Pressable>
    );
  }
  return (
    <ScrollView contentContainerStyle={s.page} key={review ? 'review' : i}>
      <View style={s.row}>
        <View style={s.inline}>
          <Feather name="message-circle" size={25} color={purple} />
          <Text style={s.logo}>Habla</Text>
        </View>
        <Pressable accessibilityRole="button" style={s.inline} onPress={() => setReview(!review)}>
          <Feather name={review ? 'arrow-left' : 'bar-chart-2'} color={purple} size={18} />
          <Text style={s.link}>{review ? 'Volver' : 'Mi progreso'}</Text>
        </Pressable>
      </View>
      {error && <Text>No se pudo guardar el progreso en este dispositivo.</Text>}
      <View style={s.meter}>
        {seed.map((q, j) => (
          <View
            key={j}
            style={[
              s.segment,
              {
                backgroundColor:
                  j < answers.length
                    ? answers[j] === q.detail
                      ? '#21956e'
                      : '#d57235'
                    : j === i
                      ? purple
                      : '#ded8f4',
              },
            ]}
          />
        ))}
      </View>
      {review || complete ? (
        <>
          <View style={s.scene}>
            <Bird />
            <View style={s.caption}>
              <Text style={s.context}>{complete ? 'Ronda terminada' : 'Esta ronda'}</Text>
              <Text style={s.phrase}>
                {hits} de {seed.length} aciertos
              </Text>
            </View>
          </View>
          <Text style={s.h2}>Mejor marca · {best}</Text>
          {answers.length === 0 && (
            <Text style={s.answer}>Responde una pregunta para ver aquí tu historial.</Text>
          )}
          {answers.map((a, j) => (
            <View key={j} style={s.option}>
              <Feather
                name={a === seed[j].detail ? 'check-circle' : 'x-circle'}
                color={a === seed[j].detail ? '#197755' : '#b74822'}
                size={21}
              />
              <View style={{ flex: 1 }}>
                <Text style={s.answer}>{seed[j].name}</Text>
                <Text style={s.translation}>{seed[j].detail}</Text>
              </View>
            </View>
          ))}
          {button(complete ? 'Practicar otra vez' : 'Seguir practicando', () => {
            if (complete) save({ ...initial, best });
            setReview(false);
          })}
        </>
      ) : (
        <>
          <View style={s.row}>
            <Text style={s.small}>Inglés para el trabajo</Text>
            <Text style={s.small}>
              {i + 1} / {seed.length}
            </Text>
          </View>
          <View style={s.scene}>
            <Bird />
            <View style={s.caption}>
              <Text style={s.context}>{question.zone}</Text>
              <Text style={s.phrase}>{question.name}</Text>
            </View>
          </View>
          <Text style={s.h2}>¿Qué significa?</Text>
          {choices.map((a, j) => {
            const good = score.feedback && a === question.detail;
            const bad = score.feedback && answers[i] === a && !good;
            return (
              <Pressable
                key={a}
                accessibilityRole="button"
                accessibilityLabel={'Opción ' + (j + 1)}
                accessibilityHint={a}
                disabled={!!score.feedback}
                onPress={() => choose(a)}
                style={[s.option, good && s.good, bad && s.bad]}
              >
                <Text style={s.letter}>{'ABC'[j]}</Text>
                <Text style={[s.answer, { flex: 1 }]}>{a}</Text>
                {(bad || good) && (
                  <Feather
                    name={good ? 'check-circle' : 'x-circle'}
                    color={good ? '#197755' : '#b74822'}
                    size={22}
                  />
                )}
              </Pressable>
            );
          })}
          {score.feedback && (
            <>
              <Text
                style={[
                  s.link,
                  {
                    textAlign: 'center',
                    marginVertical: 12,
                    color: correct ? '#197755' : '#a03917',
                  },
                ]}
              >
                {correct ? '¡Muy bien!' : 'Busca la opción con la marca de verificación.'}
              </Text>
              {button(i + 1 === seed.length ? 'Ver resultados' : 'Siguiente', () =>
                save({ ...score, feedback: false }),
              )}
            </>
          )}
        </>
      )}
    </ScrollView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: paper }}>
        <StatusBar barStyle="dark-content" />
        <Practice />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const s = StyleSheet.create({
  page: { padding: 20, paddingBottom: 44, maxWidth: 560, width: '100%', alignSelf: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 7, minHeight: 44 },
  logo: { fontSize: 28, fontWeight: '900', letterSpacing: -1, color: purple },
  link: { fontSize: 15, fontWeight: '700', color: purple },
  meter: { flexDirection: 'row', gap: 5, marginVertical: 16 },
  segment: { height: 7, borderRadius: 7, flex: 1 },
  small: { color: '#60567d', fontSize: 14, fontWeight: '600' },
  scene: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    minHeight: 147,
    borderRadius: 26,
    backgroundColor: purple,
    marginTop: 15,
    paddingLeft: 7,
    overflow: 'hidden',
  },
  caption: { flex: 1, paddingHorizontal: 12, paddingVertical: 23, alignSelf: 'center' },
  context: { color: lemon, fontSize: 15, fontWeight: '700', marginBottom: 6 },
  phrase: { fontSize: 24, fontWeight: '800', color: 'white', letterSpacing: -0.5 },
  h2: { fontSize: 21, fontWeight: '800', color: ink, marginTop: 25, marginBottom: 5 },
  option: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    padding: 14,
    minHeight: 70,
    borderRadius: 17,
    backgroundColor: 'white',
    borderColor: '#ddd7f3',
    borderWidth: 1.5,
    borderBottomWidth: 4,
    marginTop: 10,
  },
  letter: {
    fontSize: 15,
    fontWeight: '800',
    color: purple,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 9,
    backgroundColor: paper,
  },
  answer: { fontSize: 16, fontWeight: '600', color: ink, lineHeight: 22 },
  translation: { fontSize: 15, color: '#62597b', marginTop: 4 },
  good: { backgroundColor: '#d6f8e6', borderColor: '#4ab891' },
  bad: { backgroundColor: '#ffe7df', borderColor: '#ed9774' },
  button: {
    backgroundColor: purple,
    borderRadius: 17,
    padding: 17,
    alignItems: 'center',
    marginTop: 6,
  },
  action: { color: 'white', fontWeight: '800', fontSize: 17 },
});
