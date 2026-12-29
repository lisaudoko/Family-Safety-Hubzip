import type { KidBandContent } from "./kid-content-types";

/**
 * Ages 6-9. Short sentences, concrete examples, a friendly tone, and one clear
 * rule per lesson. Nothing frightening: the message is always "stop, tell a
 * grown-up you trust, and you will not be in trouble".
 */
export const band69: KidBandContent = {
  band: "6-9",
  code: "b1",
  courses: [
    {
      title: "Safe Online Starters",
      category: "Safety",
      description: "The basic rules for staying safe on tablets, games and videos. Short lessons with easy rules you can remember.",
      level: "beginner",
      icon: "shield",
      color: "#4A90A4",
      premium: false,
      lessons: [
        {
          title: "Who Is a Stranger Online?",
          minutes: 5,
          intro: "A stranger is someone you have never met in real life. That is true online too, even if they seem friendly.",
          sections: [
            { type: "text", heading: "Strangers are not always easy to spot", content: "Online, anybody can pretend to be anybody. A person who says \"I'm 8 and I love your game!\" might not be 8 at all. You can't see their face or hear their voice, so you can't be sure who they are." },
            { type: "text", heading: "Friends vs. strangers", content: "A friend is someone you know in real life, like a classmate, a cousin or a neighbor, and your grown-up knows them too. A stranger is anyone else. Being nice in a game chat does not turn a stranger into a friend." },
            { type: "tip", icon: "alert-circle", content: "The Big Rule: if someone you don't know in real life talks to you online, don't answer. Show a grown-up instead." },
            { type: "text", heading: "What to do", content: "1. Don't reply.\n2. Don't tell them anything about you.\n3. Show a grown-up you trust.\nYou are never in trouble for telling. Telling is the smart and brave thing to do." },
          ],
          takeaways: [
            "A stranger is anyone you have not met in real life",
            "People online can pretend to be someone else",
            "If a stranger messages you, don't answer and tell a grown-up",
          ],
          quiz: [
            { question: "Who counts as a stranger online?", options: ["Only people who are mean", "Anyone you have not met in real life", "Only grown-ups"], answer: 1, explanation: "A stranger is anyone you have never met in real life, even if they are friendly." },
            { question: "Someone you don't know says hi in your game chat. What do you do?", options: ["Say hi back and ask who they are", "Tell them your name so you can be friends", "Don't answer and tell a grown-up"], answer: 2, explanation: "Don't answer, and show a grown-up. That keeps you safe." },
            { question: "Can people pretend to be someone else online?", options: ["No, never", "Yes, because you can't see them", "Only on videos"], answer: 1, explanation: "Online you can't see who someone really is, so people can pretend." },
          ],
        },
        {
          title: "Stop and Tell a Grown-Up",
          minutes: 5,
          intro: "Sometimes you see or hear something online that feels wrong. Your best move is to stop and tell a grown-up you trust.",
          sections: [
            { type: "text", heading: "Listen to your tummy", content: "Your body can tell you something is not right. Maybe your tummy feels funny, or your heart beats fast, or you want to hide the screen. Those feelings are a message: stop and get help." },
            { type: "text", heading: "Things to tell a grown-up about", content: "• A scary or yucky picture or video\n• Someone asking for your name, address or photos\n• A message that says \"don't tell your parents\"\n• Someone being mean to you\n• Anything that makes you feel worried or confused" },
            { type: "tip", icon: "heart", content: "You will not get in trouble for telling. Grown-ups want to know so they can help you. If one grown-up is busy, tell another one you trust, like a teacher or a grandparent." },
            { type: "text", heading: "Your Stop-Tell-Move plan", content: "STOP using the app or game. TELL a grown-up what happened. Then let them help you MOVE on, which might mean blocking the person or turning off the device." },
          ],
          takeaways: [
            "Feelings like a funny tummy are a signal to stop",
            "Secrets from your grown-ups are a red flag",
            "You are never in trouble for telling a grown-up",
          ],
          quiz: [
            { question: "A message says \"Don't tell your parents about this.\" What should you do?", options: ["Keep the secret", "Tell a grown-up right away", "Delete the app and say nothing"], answer: 1, explanation: "A safe person never asks you to keep secrets from your grown-ups. Tell them." },
            { question: "You see a picture that makes you feel yucky. What's the first step?", options: ["Stop looking", "Send it to a friend", "Look closer"], answer: 0, explanation: "Stop looking, then tell a grown-up you trust." },
            { question: "Will you be in trouble for telling a grown-up about something weird online?", options: ["Yes", "No, telling is the smart thing to do", "Only if it was your fault"], answer: 1, explanation: "Grown-ups want to help, and telling is always the right choice." },
          ],
        },
        {
          title: "Keep It Secret: Private Information",
          minutes: 6,
          intro: "Some facts about you are private. Learn which ones to keep to yourself online, and how to be safe when you're playing and chatting.",
          sections: [
            { type: "text", heading: "What is private information?", content: "Private information is anything that could help a stranger find you or pretend to be you:\n• Your full name\n• Your home address\n• Your school's name\n• Your phone number\n• Your passwords\n• Photos of you or your home" },
            { type: "text", heading: "Pick a safe nickname", content: "In games and apps, use a nickname that doesn't have your real name, age or school in it. \"StarGlider77\" is safe. \"EmmaSmithGrade3\" is not." },
            { type: "tip", icon: "lock", content: "Passwords are only for you and your grown-ups. Don't tell your password to friends, even your best friend." },
            { type: "text", heading: "Ask first", content: "Before you share a photo, type a name, or sign up for anything, ask a grown-up. If a website asks for your information and you're not sure, close it and ask." },
          ],
          takeaways: [
            "Your name, address, school and passwords are private",
            "Use a nickname that doesn't show who you are",
            "Ask a grown-up before sharing anything",
          ],
          quiz: [
            { question: "Which is the safest game nickname?", options: ["EmmaSmithGrade3", "StarGlider77", "Emma from Oak Street"], answer: 1, explanation: "StarGlider77 doesn't tell anyone your real name, age or where you live." },
            { question: "A new online friend asks which school you go to. What do you do?", options: ["Tell them, they seem nice", "Don't tell, and show a grown-up", "Tell them just the name of the town"], answer: 1, explanation: "School names are private. Keep them to yourself and tell a grown-up." },
            { question: "Who can you share your password with?", options: ["Your best friend", "Anyone who asks nicely", "Only your grown-ups"], answer: 2, explanation: "Passwords are for you and your grown-ups only." },
          ],
        },
      ],
    },
    {
      title: "Be Kind Online",
      category: "Social",
      description: "Being a good friend works on screens too. Learn how to be kind, what to do when someone is mean, and how to be a good sport.",
      level: "beginner",
      icon: "heart",
      color: "#E07B39",
      premium: false,
      lessons: [
        {
          title: "Kind Words, Kind Clicks",
          minutes: 5,
          intro: "Words on a screen can make people smile or feel sad, just like words said out loud. You can choose kind ones.",
          sections: [
            { type: "text", heading: "Screens have feelings behind them", content: "When you send a message, a real person reads it. You can't see their face, so you can't see if they feel happy or hurt. That means you need to be extra careful with your words." },
            { type: "text", heading: "The THINK check", content: "Before you send, ask:\nT - Is it True?\nH - Is it Helpful?\nI - Is it Inspiring or Kind?\nN - Is it Necessary?\nK - Is it Kind?\nIf the answer is no, don't send it." },
            { type: "tip", icon: "smile", content: "Try this: would you say it to their face with a grown-up listening? If not, don't type it." },
            { type: "text", heading: "Be a kind helper", content: "You can be kind by saying \"good job\" in a game, inviting a lonely player to join, or telling a grown-up if someone is being left out." },
          ],
          takeaways: [
            "There is a real person reading every message",
            "Use the THINK check before you send",
            "Kind words make the internet a better place",
          ],
          quiz: [
            { question: "Why should you be careful with words online?", options: ["Computers get upset", "A real person reads them and can feel hurt", "Nobody will ever see them"], answer: 1, explanation: "Real people read your messages, and words can hurt even on a screen." },
            { question: "What does the K in THINK stand for?", options: ["Keep going", "Kind", "Know"], answer: 1, explanation: "K stands for Kind. Is what I'm saying kind?" },
            { question: "You're about to send something that might hurt a friend. What's best?", options: ["Send it as a joke", "Don't send it", "Send it to someone else"], answer: 1, explanation: "If it isn't kind, don't send it." },
          ],
        },
        {
          title: "When Someone Is Mean Online",
          minutes: 6,
          intro: "Sometimes people say mean things online. It is not your fault, and there are clear steps you can take.",
          sections: [
            { type: "text", heading: "It's not your fault", content: "If someone is mean to you online, it is about them, not you. You didn't do anything to deserve it. Feeling sad or angry is normal." },
            { type: "text", heading: "Your 4 steps", content: "1. Don't answer back. Being mean back can make it worse.\n2. Tell a grown-up right away.\n3. Don't delete it yet. A grown-up may want to see it.\n4. Let a grown-up help you block or report the person." },
            { type: "tip", icon: "shield", content: "Blocking someone doesn't make you a bad person. It is like closing the door when someone is being rude." },
            { type: "text", heading: "Helping a friend", content: "If you see someone being mean to a friend, don't join in. You can send your friend a kind message and tell a grown-up. Being an upstander (someone who helps) matters a lot." },
          ],
          takeaways: [
            "Mean messages are never your fault",
            "Don't answer back; tell a grown-up",
            "Blocking and reporting are safe and smart",
          ],
          quiz: [
            { question: "Someone sends you a mean message. What should you do first?", options: ["Send a meaner one back", "Tell a grown-up", "Pretend it didn't happen"], answer: 1, explanation: "Telling a grown-up is the best first step." },
            { question: "Is it your fault if someone is mean to you online?", options: ["Yes", "No, never", "Sometimes"], answer: 1, explanation: "Someone being mean is about them, not you." },
            { question: "You see someone being mean to your friend. What can you do?", options: ["Join in so they don't pick on you", "Be kind to your friend and tell a grown-up", "Do nothing and laugh"], answer: 1, explanation: "Being an upstander means helping your friend and telling a grown-up." },
          ],
        },
        {
          title: "Games and Good Sportsmanship",
          minutes: 5,
          intro: "Games are fun when everybody plays fair and nicely. Learn how to be a great teammate, win or lose.",
          sections: [
            { type: "text", heading: "Being a good sport", content: "A good sport plays fair, says \"good game\" at the end, helps newer players and stays calm if they lose. Winning feels better when everyone had fun." },
            { type: "text", heading: "When other players act badly", content: "Some players shout, cheat or say mean things. You don't have to put up with it. Use the mute and block buttons, leave the game, and tell a grown-up if it was upsetting." },
            { type: "tip", icon: "play-circle", content: "Ask a grown-up to help you set up the game's safety settings, like turning off chat with people you don't know." },
            { type: "text", heading: "Spending money", content: "Some games let you buy things with real money. Never buy anything without asking a grown-up first, even if the game makes it look easy." },
          ],
          takeaways: [
            "Play fair and say \"good game\"",
            "You can mute, block or leave if players are rude",
            "Ask a grown-up before buying anything in a game",
          ],
          quiz: [
            { question: "A player in your game keeps being rude. What can you do?", options: ["Mute or block them and tell a grown-up", "Be rude back", "Give them your password"], answer: 0, explanation: "Mute or block, then tell a grown-up if you were upset." },
            { question: "A game shows a button to buy cool stuff. What should you do?", options: ["Tap it", "Ask a grown-up first", "Ask a friend to buy it"], answer: 1, explanation: "Real money is involved, so always ask a grown-up first." },
            { question: "What does a good sport do at the end of a game?", options: ["Brag", "Say \"good game\"", "Quit without a word"], answer: 1, explanation: "Saying \"good game\" is kind to everyone." },
          ],
        },
      ],
    },
    {
      title: "Screen Time Smarts",
      category: "Wellness",
      description: "How to balance screens with sleep, play and family time, tell what's real from what's pretend, and spot ads that want your attention.",
      level: "beginner",
      icon: "sun",
      color: "#3A7D6B",
      premium: true,
      lessons: [
        {
          title: "Your Brain Needs Breaks",
          minutes: 5,
          intro: "Screens are fun, but your eyes, body and brain need breaks. Learn easy ways to balance your day.",
          sections: [
            { type: "text", heading: "What too much screen time feels like", content: "Do you ever feel grumpy, tired, or like you can't stop? That's your body saying it needs a break. Your eyes get tired, and so does your brain." },
            { type: "text", heading: "Ideas to take a break", content: "• Run, jump or dance\n• Draw or build something\n• Read a book\n• Help cook\n• Play outside or with a pet\n• Have a talk with someone in your family" },
            { type: "tip", icon: "eye", content: "Try the 20-20-20 trick. Every 20 minutes, look at something far away for 20 seconds." },
            { type: "text", heading: "Sleep comes first", content: "Screens before bed make it harder to fall asleep. Turn them off at least an hour before bedtime, and leave devices out of your bedroom at night." },
          ],
          takeaways: [
            "Your body tells you when it needs a break",
            "Do a screen-free activity you love every day",
            "Turn screens off an hour before bed",
          ],
          quiz: [
            { question: "What is a good break from screens?", options: ["Another screen", "Playing outside", "Staring at the TV"], answer: 1, explanation: "Moving your body and playing outside rests your eyes and brain." },
            { question: "When should screens go off before bed?", options: ["Right when you fall asleep", "About an hour before", "Never"], answer: 1, explanation: "Turning screens off an hour before bed helps you sleep better." },
            { question: "What does the 20-20-20 trick help?", options: ["Your eyes", "Your game score", "Your password"], answer: 0, explanation: "Looking far away every 20 minutes rests your eyes." },
          ],
        },
        {
          title: "Is It Real? Pictures and Videos",
          minutes: 6,
          intro: "Not everything you see online is real. Photos can be changed, and videos can be made up. Be a curious detective.",
          sections: [
            { type: "text", heading: "Pretend things look real", content: "Cartoons, filters and computer tricks can make people and animals look like they're doing things that never happened. Some videos are made by computers and look very real." },
            { type: "text", heading: "Detective questions", content: "1. Does this look too amazing to be true?\n2. Who made it?\n3. Can a grown-up help me check?\nIf you aren't sure, ask." },
            { type: "tip", icon: "search", content: "If a video or message says \"Share this or something bad will happen!\" it is a trick. Don't share. Show a grown-up." },
            { type: "text", heading: "Don't believe everything", content: "Anyone can post anything online, and some of it is wrong. Trusted places for facts are your teacher, books from the library, and websites a grown-up helps you find." },
          ],
          takeaways: [
            "Photos and videos can be changed or made up",
            "Ask \"Is this too amazing to be true?\"",
            "Check with a grown-up before believing or sharing",
          ],
          quiz: [
            { question: "A video shows a dog talking in full sentences. What's likely true?", options: ["It's real", "It's probably made up or edited", "All dogs can talk"], answer: 1, explanation: "Videos can be edited or computer-made. Ask a grown-up if you are not sure." },
            { question: "A message says \"Share with 10 friends or bad luck will come!\" What do you do?", options: ["Share it fast", "Don't share, and show a grown-up", "Share it with everyone you know"], answer: 1, explanation: "Messages like that are tricks. Don't share them." },
            { question: "Who can help you check if something is true?", options: ["A trusted grown-up", "Anyone online", "Nobody"], answer: 0, explanation: "A trusted grown-up can help you find the facts." },
          ],
        },
        {
          title: "Ads, Tricks and \"Free\" Stuff",
          minutes: 5,
          intro: "Some things online are made to get your attention or your money. Learn to spot the tricks.",
          sections: [
            { type: "text", heading: "What is an ad?", content: "An ad is a message that wants you to buy or click on something. In videos and games, ads can look like part of the show. Some are sneaky about it." },
            { type: "text", heading: "Tricks to watch for", content: "• \"FREE!\" buttons that ask for a grown-up's card\n• Pop-ups that say you won a prize\n• Flashing buttons and countdown clocks\n• Characters that beg you to keep playing" },
            { type: "tip", icon: "alert-triangle", content: "Prizes you didn't enter for are never real. Close the pop-up and tell a grown-up." },
            { type: "text", heading: "What to do", content: "Don't tap pop-ups. Don't download anything without asking. If you don't know how to close an ad, ask a grown-up. Closing it is always fine." },
          ],
          takeaways: [
            "Ads want your attention or money",
            "Pop-up prizes are tricks",
            "Ask a grown-up before downloading or buying",
          ],
          quiz: [
            { question: "A pop-up says YOU WON A FREE TABLET! What's right?", options: ["Tap it right away", "Close it and tell a grown-up", "Type in your address"], answer: 1, explanation: "Pop-up prizes are tricks. Close and tell a grown-up." },
            { question: "What do ads want you to do?", options: ["Buy or click", "Go to sleep", "Do your homework"], answer: 0, explanation: "Ads want you to buy something or click on something." },
            { question: "Before you download a new game, you should...", options: ["Just download it", "Ask a grown-up", "Ask a stranger"], answer: 1, explanation: "Some downloads are unsafe, so ask a grown-up first." },
          ],
        },
      ],
    },
  ],
  challenges: [
    {
      title: "Make a Safe Nickname",
      description: "Pick a cool nickname that keeps your real information secret.",
      duration: "10 min",
      icon: "user",
      color: "#4A90A4",
      category: "Privacy",
      premium: false,
      steps: [
        "Write down 3 nickname ideas that don't include your real name, age or school.",
        "Show your ideas to a grown-up and ask which are the safest.",
        "Choose one and use it for your games and apps.",
        "Ask a grown-up to help you check that your profile doesn't show your photo or address.",
      ],
      tips: ["Use animals, colors or favorite things plus a number.", "Avoid your birthday, your school or your street."],
      successCriteria: "You picked a safe nickname and a grown-up checked your profile.",
    },
    {
      title: "My Safe Grown-Ups List",
      description: "Make a list of people you can always go to if something online feels wrong.",
      duration: "10 min",
      icon: "users",
      color: "#E07B39",
      category: "Safety",
      premium: false,
      steps: [
        "Think of 3 grown-ups you trust, like a parent, teacher or relative.",
        "Draw or write their names on a card.",
        "Tell each one: \"If something online feels weird, I will come to you.\"",
        "Keep the card somewhere you can see it.",
      ],
      tips: ["Choose at least one person you see every day.", "Pick someone different for when your parent is away."],
      successCriteria: "You have a list of 3 safe grown-ups and told each one.",
    },
    {
      title: "Screen-Free Fun Hour",
      description: "Try one whole hour of fun without any screens.",
      duration: "1 hour",
      icon: "sun",
      color: "#3A7D6B",
      category: "Wellness",
      premium: false,
      steps: [
        "Pick a time with a grown-up when you will turn screens off.",
        "Choose your activity: draw, build, play outside or play a board game.",
        "Have fun for a whole hour.",
        "Tell a grown-up one thing you liked about it.",
      ],
      tips: ["Invite a family member to join.", "Keep a drawing or a build to show later."],
      successCriteria: "You finished one hour without screens and shared what you enjoyed.",
    },
  ],
  assessments: [
    {
      title: "My Online Safety Check",
      shortTitle: "Safety Check",
      description: "Find out how much you already know about staying safe online.",
      icon: "shield",
      color: "#4A90A4",
      duration: "~3 min",
      questions: [
        { question: "A stranger messages you in a game. What do you do?", category: "Safety", options: [
          { label: "I don't answer and I tell a grown-up", score: 3 },
          { label: "I answer, but I don't tell them private things", score: 1 },
          { label: "I chat with them, they seem nice", score: 0 },
          { label: "I'm not sure what I'd do", score: 0 },
        ] },
        { question: "Which of these is OK to share online?", category: "Privacy", options: [
          { label: "None of them without asking a grown-up", score: 3 },
          { label: "My favorite color and animal", score: 2 },
          { label: "My school's name", score: 0 },
          { label: "My home address", score: 0 },
        ] },
        { question: "Something online makes you feel scared or yucky. What do you do?", category: "Safety", options: [
          { label: "Stop and tell a grown-up right away", score: 3 },
          { label: "Tell a friend", score: 1 },
          { label: "Keep it to myself", score: 0 },
          { label: "Keep looking", score: 0 },
        ] },
        { question: "Someone sends you a mean message. What do you do?", category: "Communication", options: [
          { label: "Don't answer and show a grown-up", score: 3 },
          { label: "Block them myself", score: 2 },
          { label: "Send a mean one back", score: 0 },
          { label: "Pretend it's fine", score: 0 },
        ] },
        { question: "A pop-up says you won a prize. What do you do?", category: "Scams", options: [
          { label: "Close it and tell a grown-up", score: 3 },
          { label: "Close it and say nothing", score: 2 },
          { label: "Tap it to see the prize", score: 0 },
          { label: "Type my name so I get it", score: 0 },
        ] },
        { question: "How often do you take screen-free breaks?", category: "Wellness", options: [
          { label: "Every day", score: 3 },
          { label: "A few times a week", score: 2 },
          { label: "Not very often", score: 1 },
          { label: "Almost never", score: 0 },
        ] },
      ],
    },
  ],
};
