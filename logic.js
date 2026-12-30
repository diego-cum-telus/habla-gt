function scoreAnswers(answers, seed) {
  return answers.filter((a, j) => a === seed[j].detail).length;
}

module.exports = { scoreAnswers };
