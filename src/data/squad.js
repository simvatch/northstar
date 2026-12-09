import { asset } from '../lib/assets'
import { at } from '../lib/dates'

// Squad members
export const ME = 'me'

export const members = {
  me: { name: 'You', initials: 'J', colour: '#eddbff' },
  lena: { name: 'Lena T', initials: 'LT', avatar: asset('av-lena.png'), boardAvatar: asset('av-lena-board.png'), nameColour: '#3e8eef', colour: '#d9ecff' },
  david: { name: 'David', initials: 'D', avatar: asset('av-david.png'), nameColour: '#17a488', colour: '#cceddb' },
  anna: { name: 'Coach Anna', initials: 'A', avatar: asset('av-anna.png'), nameColour: '#b98500', colour: '#fff2cc', coach: true },
  maya: { name: 'Maya R', short: 'Maya R.', initials: 'MR', nameColour: '#d0457a', colour: '#cceddb' },
  karim: { name: 'Karim B', short: 'Karim B.', initials: 'KB', nameColour: '#5a6cf0', colour: '#d9e0ff' },
  sophie: { name: 'Sophie M', short: 'Sophie M.', initials: 'SM', nameColour: '#c76a00', colour: '#fff2cc' },
  paul: { name: 'Paul D', short: 'Paul D.', initials: 'PD', nameColour: '#17a488', colour: '#cceddb' },
  emma: { name: 'Coach Emma', initials: 'E', nameColour: '#b98500', colour: '#fff2cc', coach: true },
}

// Shared files seed: week and date set where the Figma design fixes them
const f = {
  walkPhoto: { id: 'f-walk', kind: 'photo', name: 'Morning squad walk.jpg', src: asset('photo-1.png'), by: 'lena', at: at(0, 10, 12) },
  couch5k: { id: 'f-c25k', kind: 'link', name: 'Couch to 5K: week-by-week running plan', url: 'https://www.nhs.uk/live-well/exercise/running-and-aerobic-exercises/get-running-with-couch-to-5k/', domain: 'nhs.uk', by: 'lena', at: at(1, 18, 20), week: 'Week 15-24 Dec' },
  annaVoice: { id: 'f-voice1', kind: 'audio', name: 'Voice note', seconds: 42, by: 'anna', at: at(1, 19, 2) },
  mealPlan: { id: 'f-meal', kind: 'document', ext: 'PDF', name: 'Week 5 meal plan.pdf', size: '1.2 MB', by: 'emma', at: at(2, 9, 30), week: 'Week 7-14 Dec', date: '10 Jun' },
  lunchPhoto: { id: 'f-lunch', kind: 'photo', name: 'Lunch prep.jpg', src: asset('photo-2.webp'), by: 'maya', at: at(2, 13, 4) },
  lowImpact: { id: 'f-lowimpact', kind: 'link', name: '15-min low-impact workout at home', url: 'https://www.youtube.com/results?search_query=15+minute+low+impact+workout', domain: 'youtube.com', by: 'emma', at: at(3, 8, 15), week: 'Week 15-24 Dec' },
  shopping: { id: 'f-shop', kind: 'document', ext: 'PDF', name: 'Shopping list – high protein.pdf', size: '340 KB', by: 'maya', at: at(4, 17, 45), week: 'Week 7-14 Dec', date: '8 Jun' },
  mealPrep: { id: 'f-prep', kind: 'photo', name: 'Meal prep Sunday.jpg', src: asset('photo-3.webp'), by: 'karim', at: at(5, 11, 20) },
  recipes: { id: 'f-recipes', kind: 'document', ext: 'DOC', name: 'Squad recipes we love.docx', size: '85 KB', by: 'karim', at: at(6, 20, 10), week: 'Week 7-14 Dec', date: '5 Jun' },
  breakfasts: { id: 'f-breakfast', kind: 'link', name: '10 high-protein breakfasts under 400 kcal', url: 'https://www.bbcgoodfood.com/recipes/collection/high-protein-breakfast-recipes', domain: 'bbcgoodfood.com', by: 'sophie', at: at(6, 8, 2), week: 'Week 15-24 Dec' },
  breathing: { id: 'f-breath', kind: 'audio', name: 'Breathing exercise.m4a', seconds: 190, by: 'emma', at: at(8, 7, 30) },
  brisk: { id: 'f-brisk', kind: 'link', name: 'Brisk walking: how to start', url: 'https://www.youtube.com/results?search_query=brisk+walking+for+beginners', domain: 'youtube.com', by: 'paul', at: at(9, 18, 0) },
  mindful: { id: 'f-mindful', kind: 'link', name: 'Mindful eating: a 5-minute practice', url: 'https://www.headspace.com/mindfulness/mindful-eating', domain: 'headspace.com', by: 'paul', at: at(10, 21, 14) },
  pantry: { id: 'f-pantry', kind: 'photo', name: 'Lentil curry batch.jpg', src: asset('recipe-3.webp'), by: 'paul', at: at(7, 19, 40) },
  omelette: { id: 'f-omelette', kind: 'photo', name: 'Veggie omelette.jpg', src: asset('recipe-2.webp'), by: 'sophie', at: at(8, 8, 50) },
  quinoa: { id: 'f-quinoa', kind: 'photo', name: 'Quinoa bowl.jpg', src: asset('recipe-1.webp'), by: 'karim', at: at(9, 13, 0) },
  parkrun: { id: 'f-parkrun', kind: 'photo', name: 'Park run crew.jpg', src: asset('banner.webp'), by: 'lena', at: at(11, 10, 30) },
  stretch: { id: 'f-stretch', kind: 'photo', name: 'Morning stretch.jpg', src: asset('read-2.png'), by: 'maya', at: at(12, 7, 15) },
  scales: { id: 'f-scales', kind: 'photo', name: 'Kitchen scales.jpg', src: asset('read-1.png'), by: 'david', at: at(13, 18, 5) },
  plan2: { id: 'f-plan4', kind: 'document', ext: 'PDF', name: 'Week 4 meal plan.pdf', size: '1.1 MB', by: 'emma', at: at(9, 9, 30) },
}

// Older shares, so the counts match the design (24 photos, 8 documents, 12 links)
const olderPhotos = [
  ['Smoothie bowl.jpg', 'home-recipe.webp', 'maya'],
  ['Saturday hike.jpg', 'video-2.webp', 'lena'],
  ['Home workout corner.jpg', 'video-1.webp', 'karim'],
  ['Farmers market haul.jpg', 'picked.webp', 'sophie'],
  ['Post-run stretch.jpg', 'video-3.webp', 'paul'],
  ['Prepped lunches.jpg', 'article-3.png', 'david'],
  ['Green salad.jpg', 'article-1.png', 'maya'],
  ['Evening walk.jpg', 'article-4.png', 'lena'],
  ['Breakfast plate.jpg', 'article-2.webp', 'karim'],
  ['Squad picnic.jpg', 'photo-1.png', 'sophie'],
  ['Veg box.jpg', 'recipe-1.webp', 'paul'],
  ['Soup batch.jpg', 'recipe-3.webp', 'david'],
  ['Yoga mat.jpg', 'read-2.png', 'maya'],
  ['Water bottle goal.jpg', 'read-1.png', 'lena'],
  ['Baked salmon.jpg', 'photo-2.webp', 'karim'],
].map(([name, img, by], i) => ({ id: `f-old-photo-${i}`, kind: 'photo', name, src: asset(img), by, at: at(14 + i * 2, 12, 0) }))

const olderDocs = [
  ['Week 3 meal plan.pdf', 'PDF', '1.0 MB', 'emma'],
  ['Portion guide.pdf', 'PDF', '420 KB', 'anna'],
  ['Weekly food diary.docx', 'DOC', '64 KB', 'lena'],
  ['Week 2 meal plan.pdf', 'PDF', '980 KB', 'emma'],
].map(([name, ext, size, by], i) => ({ id: `f-old-doc-${i}`, kind: 'document', ext, name, size, by, at: at(15 + i * 4, 9, 0) }))

const olderLinks = [
  ['How much water should you drink?', 'nhs.uk', 'https://www.nhs.uk/live-well/eat-well/food-guidelines-and-food-labels/water-drinks-nutrition/', 'david'],
  ['Easy batch-cooking ideas for the week', 'bbcgoodfood.com', 'https://www.bbcgoodfood.com/recipes/collection/batch-cooking-recipes', 'karim'],
  ['10-minute morning stretch', 'youtube.com', 'https://www.youtube.com/results?search_query=10+minute+morning+stretch', 'maya'],
  ['Better sleep: simple tips', 'nhs.uk', 'https://www.nhs.uk/every-mind-matters/mental-wellbeing-tips/how-to-fall-asleep-faster-and-sleep-better/', 'anna'],
  ['Find a parkrun near you', 'parkrun.org.uk', 'https://www.parkrun.org.uk/events/events/', 'lena'],
  ['High-fibre lunches', 'bbcgoodfood.com', 'https://www.bbcgoodfood.com/recipes/collection/high-fibre-recipes', 'sophie'],
  ['Strength training for beginners', 'nhs.uk', 'https://www.nhs.uk/live-well/exercise/strength-and-flexibility-exercises/', 'paul'],
].map(([name, domain, url, by], i) => ({ id: `f-old-link-${i}`, kind: 'link', name, domain, url, by, at: at(12 + i * 3, 19, 0) }))

// Voice notes stay in the chat; Files shows photos, documents and links
export const seedFiles = () => [...Object.values(f).filter((x) => x.kind !== 'audio'), ...olderPhotos, ...olderDocs, ...olderLinks]

// Squad chat seed
export const seedSquadMessages = () => [
  { id: 's1', from: 'karim', text: 'Who’s in for the park walk on Saturday? 🚶', at: at(1, 17, 58) },
  { id: 's2', from: 'lena', text: 'Me! Also found this — really gentle way to build up running', at: at(1, 18, 19) },
  { id: 's3', from: 'lena', attachment: f.couch5k, at: at(1, 18, 20) },
  { id: 's4', from: 'anna', attachment: f.annaVoice, at: at(1, 19, 2) },
  { id: 's5', from: ME, text: 'Count me in for Saturday 🙌', at: at(1, 19, 10), status: 'read' },
  { id: 's6', from: 'lena', attachment: f.walkPhoto, text: 'Squad walk this morning 🌞', at: at(0, 10, 12) },
  { id: 's7', from: 'lena', text: 'Quick one — anyone else finding walks easier now? I used to hate them, now they’re kind of… nice?', at: at(0, 12, 5) },
  { id: 's8', from: 'david', text: 'Yes! I walk after lunch now instead of scrolling. Didn’t expect that.', at: at(0, 12, 9) },
  { id: 's9', from: 'anna', text: 'Love hearing this ❤️\nSmall habits stacking up – that’s exactly how this works.', at: at(0, 12, 11) },
  { id: 's10', from: ME, text: 'Thanks everyone. Feeling more motivated again today 💪', at: at(0, 12, 14), status: 'read' },
  { id: 's11', from: 'anna', text: 'That’s what the squad is for 💛\nSee you all tomorrow and don’t forget our meetup on the 21st.', at: at(0, 12, 16) },
]

// Coach chat seed
export const seedCoachMessages = () => [
  { id: 'c1', from: 'anna', text: 'Hi John, how did the first week of the new meal plan feel?', at: at(1, 9, 0) },
  { id: 'c2', from: ME, text: 'Better than expected! I struggled a bit on Friday evening though.', at: at(1, 9, 24), status: 'read' },
  { id: 'c3', from: 'anna', text: 'That’s completely normal. Let’s look at Friday together at our check-in and plan a few easy swaps.', at: at(1, 9, 31) },
  { id: 'c4', from: 'anna', text: 'Your weekly summary is ready: 7 of 10 actions done. Nice work 💛', at: at(0, 8, 45) },
]

// Simulated replies
export const squadReplies = [
  { from: 'david', text: 'Nice one! 👏' },
  { from: 'lena', text: 'Love that! Keep going 💪' },
  { from: 'anna', text: 'Great share — thanks for keeping the squad going 💛' },
  { from: 'maya', text: 'Same here, honestly. Small steps!' },
  { from: 'karim', text: 'Proud of you 🙌' },
]

export const coachReplies = [
  'Thanks for letting me know. Let’s pick this up at your next check-in 💛',
  'That sounds like real progress. What helped most this week?',
  'Noted! I’ll add that to your plan for next week.',
]

// Weekly plans: every member has their own actions
export const seedPlans = () => ({
  me: {
    week: 5,
    of: 26,
    actions: [
      { id: 'm1', label: 'Walk 20 minutes after lunch', done: true },
      { id: 'm2', label: 'Log weight on Monday', done: true },
      { id: 'm3', label: 'Protein at breakfast (3 days)', done: true },
      { id: 'm4', label: 'Drink 2L of water a day', done: true },
      { id: 'm5', label: 'Cook one Popotte recipe', done: true },
      { id: 'm6', label: 'Read “Emotional eating” article', done: true },
      { id: 'm7', label: 'Squad check-in message', done: true },
      { id: 'm8', label: 'Seated strength session', done: false },
      { id: 'm9', label: 'Lights out by 11pm (3 nights)', done: false },
      { id: 'm10', label: 'Plan next week’s shopping list', done: false },
    ],
  },
  maya: { week: 1, tag: 'New this month', actions: ['Log starting weight', 'Watch the intro video', 'Walk 10 minutes a day', 'Set a water goal', 'Say hi to the squad', 'Book first consultation'].map((label) => ({ label, done: true })) },
  karim: { week: 12, actions: ['Run 3 × 20 min', 'Meal prep Sunday', 'Strength session × 2', 'Log weight', '8 hours of sleep (4 nights)', 'No takeaway this week', 'Share a recipe', 'Stretch 10 min daily'].map((label) => ({ label, done: true })) },
  lena: { week: 8, actions: ['Walk 8,000 steps a day', 'Couch to 5K week 2', 'Protein at every meal', 'Log weight', 'Mindful eating audio', 'Cook at home 5 nights', 'Journal 3 times', 'Water 2L a day', 'Yoga class'].map((label, i) => ({ label, done: i < 8 })) },
  sophie: { week: 1, tag: 'Just started 👋', actions: ['Log starting weight', 'Watch the intro video', 'Walk 10 minutes a day', 'Book first consultation'].map((label, i) => ({ label, done: i < 2 })) },
  paul: { week: 15, actions: ['Swim twice', 'Log weight', 'Brisk walk × 4', 'Cook at home 4 nights', 'Fruit with breakfast', 'Sleep by 11pm', 'Check in with coach', 'Low-impact cardio'].map((label, i) => ({ label, done: i < 3 })) },
})

export const leaderboardOrder = ['maya', 'karim', 'lena', 'me', 'sophie', 'paul']
