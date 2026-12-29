import type { KidBandContent } from "./kid-content-types";

/**
 * Ages 10-13. First social media, group chats, multiplayer games and AI tools.
 * Direct and respectful, real examples, no lecturing. The ask is always "pause,
 * check, talk to someone you trust".
 */
export const band1013: KidBandContent = {
  band: "10-13",
  code: "b2",
  courses: [
    {
      title: "Smart Social Starters",
      category: "Social",
      description: "Group chats, posting and friends online. How to keep your friendships healthy and your reputation in good shape.",
      level: "beginner",
      icon: "message-circle",
      color: "#7B5EA7",
      premium: false,
      lessons: [
        {
          title: "Group Chats and Drama",
          minutes: 7,
          intro: "Group chats are great, and they can get messy fast. Learn how to handle drama, screenshots and being left out.",
          sections: [
            { type: "text", heading: "Why group chats get messy", content: "Without faces or tone of voice, jokes can sound mean and small arguments grow quickly. In a big group, people also pile on, and it's easy to join in without thinking." },
            { type: "text", heading: "Your options when drama starts", content: "• Pause. You don't have to answer right now.\n• Take it offline. Talk in person or by phone with just that person.\n• Mute the chat for a while.\n• Leave the group if it stays unkind. It's allowed.\n• Don't screenshot and share private chats to stir things up." },
            { type: "tip", icon: "clock", content: "The 10-minute rule: if a message makes you angry, wait 10 minutes before replying. It saves a lot of regret." },
            { type: "text", heading: "If you're being left out", content: "Being left out of a chat or plan hurts. It happens to almost everyone at some point. Talk to someone you trust and spend time with friends who include you." },
          ],
          takeaways: [
            "Tone is hard to read in text, so pause before reacting",
            "Take heated stuff offline, or mute or leave the chat",
            "Never use screenshots to embarrass someone",
          ],
          quiz: [
            { question: "A group chat turns into an argument. What's a smart move?", options: ["Reply fast with a strong comeback", "Pause and take it offline with the person", "Add more people to take your side", "Post screenshots on your story"], answer: 1, explanation: "Pausing and talking directly calms things down. Piling on or sharing screenshots makes it worse." },
            { question: "Why can jokes sound mean in a text?", options: ["Phones are bad at jokes", "You can't hear tone or see faces", "People always mean to be mean", "Group chats are slower"], answer: 1, explanation: "Without tone and facial expressions, it's easy to misread a message." },
            { question: "You're angry about a message. What's a helpful rule?", options: ["Reply right away", "Wait 10 minutes first", "Block everyone", "Delete the chat"], answer: 1, explanation: "A short pause stops you from sending something you regret." },
          ],
        },
        {
          title: "Think Before You Post",
          minutes: 7,
          intro: "What you post can stay online for years. Learn how to share without regret and protect your reputation.",
          sections: [
            { type: "text", heading: "Your digital footprint", content: "Every post, comment and photo adds to your digital footprint, which is a trail others can find. Even things that disappear can be screenshotted or saved by someone else." },
            { type: "text", heading: "The grandma test", content: "Before you post, ask: would I be fine if my grandma, my teacher and a future coach all saw this? If not, don't post it." },
            { type: "tip", icon: "map-pin", content: "Photos can reveal where you are. Turn off location tags, and avoid posting your school uniform, street or house number." },
            { type: "text", heading: "Other people count too", content: "Ask before posting a photo of a friend. Something funny to you might embarrass them. You wouldn't want it done to you." },
          ],
          takeaways: [
            "Posts can be saved or shared even if you delete them",
            "Use the grandma test before posting",
            "Ask permission before posting photos of others, and turn off location tags",
          ],
          quiz: [
            { question: "You delete a post. Is it definitely gone?", options: ["Yes, always", "No, someone may have screenshotted or saved it", "Yes, after a day", "Only if it was a photo"], answer: 1, explanation: "Anyone who saw it could have saved it. Think before you post." },
            { question: "What can a photo reveal if location tags are on?", options: ["Nothing", "Where you took it", "Your password", "Your age"], answer: 1, explanation: "Location tags can show exactly where a photo was taken, like your home or school." },
            { question: "Your friend looks silly in a photo. What should you do before posting?", options: ["Post it, it's funny", "Ask them first", "Tag everyone", "Post it from a fake account"], answer: 1, explanation: "Always ask. Respecting others online matters." },
          ],
        },
        {
          title: "Friends vs. Followers",
          minutes: 6,
          intro: "Having lots of followers isn't the same as having friends. Learn how to keep your circle safe and real.",
          sections: [
            { type: "text", heading: "Who should follow you?", content: "A good rule: only accept follows and friend requests from people you know in real life. A big number of followers feels good, but each stranger is someone who can see your posts and message you." },
            { type: "text", heading: "Fake profiles", content: "Anyone can make a profile with someone else's pictures. Warning signs: very few posts, photos that look too perfect, asking lots of personal questions, or becoming \"best friends\" very quickly." },
            { type: "tip", icon: "lock", content: "Set your accounts to private. Ask a parent or carer to go through the settings with you." },
            { type: "text", heading: "Comparing yourself", content: "People mostly share the best bits of their lives. Likes and follower counts aren't a measure of how great you are. If scrolling makes you feel bad, take a break or unfollow." },
          ],
          takeaways: [
            "Only accept people you actually know",
            "Be suspicious of fast \"best friends\" who ask lots of questions",
            "Likes and followers don't measure your worth",
          ],
          quiz: [
            { question: "Who should you accept as a friend online?", options: ["Anyone with lots of followers", "People you know in real life", "Anyone who is nice to you", "Anyone with the same hobbies"], answer: 1, explanation: "Keep your circle to people you know in real life." },
            { question: "Which is a warning sign of a fake profile?", options: ["Has a few friends you know", "Asks lots of personal questions right away", "Posts about school", "Has a profile photo"], answer: 1, explanation: "Fast, personal questions are a classic warning sign." },
            { question: "Why can social media make you feel bad?", options: ["People share mostly their best moments", "Everyone is happier than you", "Phones are bad for eyes", "It's only for adults"], answer: 0, explanation: "People show highlights, not the whole story, so don't compare." },
          ],
        },
      ],
    },
    {
      title: "Game Smart",
      category: "Gaming",
      description: "Playing with strangers, spending money, and keeping your account safe. Everything you need to game confidently.",
      level: "intermediate",
      icon: "play-circle",
      color: "#2D7DD2",
      premium: false,
      lessons: [
        {
          title: "Chat, Strangers and Gaming Friends",
          minutes: 7,
          intro: "Games are social. Learn how to enjoy playing with others while staying safe from people who aren't who they say they are.",
          sections: [
            { type: "text", heading: "Not everyone is who they say", content: "In a game, a player named \"Jake_12\" could be anyone. Some adults pretend to be kids to gain trust. Most players are fine, but you can't tell the difference by chatting." },
            { type: "text", heading: "Red flags", content: "• Asking you to move to a private app like Snapchat or Discord\n• Asking for photos or your real name, age, or location\n• Giving gifts, free in-game items or money\n• Saying \"this is our secret\" or \"don't tell your parents\"\n• Making you feel special very quickly" },
            { type: "tip", icon: "flag", content: "If you spot a red flag: stop talking, screenshot it, block and report, and tell a trusted adult. You're not in trouble." },
            { type: "text", heading: "Staying safe", content: "Use privacy settings to limit who can message you. Keep voice chat for people you know. Never share personal details with people you only know from games." },
          ],
          takeaways: [
            "Adults can pretend to be kids",
            "Secrets, gifts and moving to private apps are red flags",
            "Stop, screenshot, block, report and tell a trusted adult",
          ],
          quiz: [
            { question: "A gaming buddy asks you to move the chat to a private app. What do you do?", options: ["Go, since they're friendly", "Say no and tell a trusted adult", "Give them your number instead", "Ask for a gift first"], answer: 1, explanation: "Moving to a private app is a common red flag. Stay in the game and tell an adult." },
            { question: "Someone you met in a game sends you gifts and says \"don't tell your parents.\" This is...", options: ["Super generous", "A big warning sign", "Normal in games", "Fine if they're your age"], answer: 1, explanation: "Gifts plus secrets are a classic grooming tactic. Tell a trusted adult." },
            { question: "What should you do after you block and report someone?", options: ["Nothing", "Tell a trusted adult and keep the screenshot", "Delete the game", "Try to get revenge"], answer: 1, explanation: "A trusted adult can help, and a screenshot is useful evidence." },
          ],
        },
        {
          title: "In-Game Purchases and Loot Boxes",
          minutes: 6,
          intro: "Games are built to keep you playing and spending. Learn how they work so you stay in control of your money.",
          sections: [
            { type: "text", heading: "How games make money", content: "Many free games earn money from in-app purchases like skins, passes and extra lives. They use tricks such as limited-time offers and countdown timers to make you buy fast." },
            { type: "text", heading: "Loot boxes", content: "Loot boxes are paid mystery rewards, a bit like a gamble. You pay without knowing what you'll get, and rare items are very unlikely. Many countries are looking at treating them like gambling." },
            { type: "tip", icon: "dollar-sign", content: "Convert virtual money to real money. If 1,000 gems costs $9.99, an item that costs 500 gems costs about $5." },
            { type: "text", heading: "Spend smart", content: "Always ask before using a parent's card. Set a monthly limit together. Wait a day before buying. If you still want it tomorrow, you can talk about it." },
          ],
          takeaways: [
            "Timers and limited offers are designed to make you buy fast",
            "Loot boxes are like gambling with very unlikely prizes",
            "Convert virtual currency to real money, and never spend without permission",
          ],
          quiz: [
            { question: "Why do games show countdown timers on offers?", options: ["To help you save money", "To make you buy quickly without thinking", "To tell the time", "To be fair"], answer: 1, explanation: "Urgency tricks push you into buying fast." },
            { question: "What is a loot box?", options: ["A free gift", "A paid mystery reward", "A type of weapon", "A game level"], answer: 1, explanation: "You pay for a random reward, which is why it's similar to gambling." },
            { question: "1,000 gems cost $9.99. About how much do 300 gems cost?", options: ["$1", "$3", "$6", "$10"], answer: 1, explanation: "300 is about 30% of 1,000, so about $3. Converting helps you see real cost." },
          ],
        },
        {
          title: "Scams, Cheats and Account Theft",
          minutes: 7,
          intro: "Hackers love gamers. Learn the tricks used to steal accounts and how to stop them.",
          sections: [
            { type: "text", heading: "Common gaming scams", content: "• \"Free skins\" or \"free currency\" sites that ask you to log in\n• Cheat or hack downloads that contain viruses\n• Fake trade offers or \"I'll double your items\"\n• Messages pretending to be support or an admin asking for your password" },
            { type: "text", heading: "How to protect your account", content: "1. Use a long, unique password for each game.\n2. Turn on two-step verification (2FA).\n3. Never share your password, not even with a friend.\n4. Only download from official stores.\n5. Log in only through the official app or website." },
            { type: "tip", icon: "key", content: "No real support person will ever ask for your password. If they do, it's a scam." },
            { type: "text", heading: "If your account is stolen", content: "Tell a trusted adult right away. Change your password, log out of all devices, turn on 2FA and contact the game's official support." },
          ],
          takeaways: [
            "Free currency sites and cheat downloads are scam traps",
            "Use unique passwords and turn on 2FA",
            "Nobody legit asks for your password",
          ],
          quiz: [
            { question: "A website offers free skins if you log in with your game account. What is it?", options: ["A great deal", "A scam to steal your login", "A game update", "An official giveaway"], answer: 1, explanation: "Fake login pages are used to steal accounts. Never log in through links like that." },
            { question: "What does 2FA add to your account?", options: ["More game levels", "A second check besides your password", "A faster login", "A new username"], answer: 1, explanation: "Two-step verification means a stolen password alone isn't enough." },
            { question: "Someone says they're game support and asks for your password. What now?", options: ["Give it to fix the issue", "Refuse, because real support never asks", "Give half of it", "Ask a friend"], answer: 1, explanation: "Real support never asks for your password." },
          ],
        },
      ],
    },
    {
      title: "AI and Truth Detective",
      category: "Technology",
      description: "Spot fake pictures and fake news, use AI helpers wisely, and lock down your accounts with strong passwords.",
      level: "intermediate",
      icon: "cpu",
      color: "#3A7D6B",
      premium: true,
      lessons: [
        {
          title: "Spotting Fake Stuff Online",
          minutes: 7,
          intro: "Fake photos, edited videos and made-up news spread quickly. Learn how to check before you believe or share.",
          sections: [
            { type: "text", heading: "Why fakes spread", content: "Shocking and funny things get shared fast, and many people share without checking. Some fakes are made to get clicks, some to trick you, and some are just jokes that went too far." },
            { type: "text", heading: "The SIFT check", content: "S - Stop. Don't share yet.\nI - Investigate the source. Who posted it?\nF - Find better coverage. Are trusted sites reporting it?\nT - Trace it back to the original photo or video." },
            { type: "tip", icon: "image", content: "Try a reverse image search to see where a photo came from. Look for odd hands, blurry edges and strange text." },
            { type: "text", heading: "AI-made images and videos", content: "AI can create realistic photos, voices and videos of people who never did or said those things. These are called deepfakes. If something is shocking, doubly check it." },
          ],
          takeaways: [
            "Stop before you share anything shocking",
            "Use SIFT: Stop, Investigate, Find better coverage, Trace",
            "AI can create very realistic fakes, so verify first",
          ],
          quiz: [
            { question: "What does the S in SIFT stand for?", options: ["Share", "Stop", "Search", "Scroll"], answer: 1, explanation: "Stop and think before you share." },
            { question: "What's a deepfake?", options: ["A very deep video", "AI-made media that shows things that never happened", "A video filter", "A news channel"], answer: 1, explanation: "Deepfakes use AI to make convincing fake videos, images or voices." },
            { question: "What's a quick way to check where a photo came from?", options: ["Reverse image search", "Look at the likes", "Ask the commenter", "Zoom in"], answer: 0, explanation: "Reverse image search tools find a photo's original source." },
          ],
        },
        {
          title: "Using AI Chatbots Wisely",
          minutes: 7,
          intro: "AI helpers can explain things, brainstorm and quiz you. They also make mistakes. Here's how to use them well.",
          sections: [
            { type: "text", heading: "What chatbots are good at", content: "They can explain topics in simple words, give ideas, help you practice for a test and check your spelling. Think of them like a very quick helper, not a teacher who is always right." },
            { type: "text", heading: "What to watch out for", content: "• They can sound confident and be wrong.\n• They can invent facts, quotes and links.\n• They don't know you, so don't tell them private details.\n• Copying their answer for homework isn't learning, and may break school rules." },
            { type: "tip", icon: "check-circle", content: "Ask the chatbot to explain, not just answer. Then check important facts with a trusted source." },
            { type: "text", heading: "AI friends", content: "Some apps pretend to be your friend. They can feel real, but they're programs. They're not a replacement for real people. If you feel very sad or unsafe, talk to a person you trust." },
          ],
          takeaways: [
            "AI can be wrong while sounding sure",
            "Don't share private details with a chatbot",
            "Use it to learn, not to skip learning, and check the facts",
          ],
          quiz: [
            { question: "A chatbot gives you a fact for a school project. What should you do?", options: ["Trust it completely", "Check it with a reliable source", "Ask the chatbot if it's sure", "Copy it exactly"], answer: 1, explanation: "AI can make mistakes. Verify important facts." },
            { question: "Which is OK to tell an AI chatbot?", options: ["Your full address", "Your school and class", "A question about a science topic", "Your passwords"], answer: 2, explanation: "Keep personal details private. Topic questions are fine." },
            { question: "Why is copying AI answers for homework a problem?", options: ["It's too slow", "You don't learn, and it may break school rules", "It uses more battery", "It's too easy to spot"], answer: 1, explanation: "Homework is for learning, and schools have rules on AI use." },
          ],
        },
        {
          title: "Passwords and Two-Step Protection",
          minutes: 6,
          intro: "A strong password and two-step verification are the best locks for your accounts. Here's how to build them.",
          sections: [
            { type: "text", heading: "What makes a strong password", content: "Long is stronger than complicated. A passphrase of four random words like \"purple-river-banana-lamp\" is hard to guess and easy to remember. Never use your name, birthday or \"123456\"." },
            { type: "text", heading: "Never reuse passwords", content: "If you use one password everywhere and one site gets hacked, criminals try it on your other accounts. Use a different password for each important account. A password manager can help, and a parent can set one up with you." },
            { type: "tip", icon: "smartphone", content: "Turn on two-step verification (2FA). Even if someone learns your password, they still need the code from your phone." },
            { type: "text", heading: "Keep it private", content: "Don't share passwords with friends, and don't type them on sites reached through links in messages. If a friend's account sends you a strange link, it may have been hacked." },
          ],
          takeaways: [
            "Long passphrases beat short complicated passwords",
            "Use a different password for each account",
            "Turn on 2FA and never share passwords",
          ],
          quiz: [
            { question: "Which password is strongest?", options: ["password123", "myname2012", "purple-river-banana-lamp", "qwerty"], answer: 2, explanation: "A long passphrase of random words is strong and memorable." },
            { question: "Why not reuse one password everywhere?", options: ["It's boring", "If one site is hacked, all your accounts are at risk", "Websites forbid it", "It slows your phone"], answer: 1, explanation: "A single leak could let attackers into everything." },
            { question: "What does two-step verification do?", options: ["Makes you log in twice", "Needs a second proof like a code, even with your password", "Deletes your password", "Hides your account"], answer: 1, explanation: "A second step stops thieves who only know your password." },
          ],
        },
      ],
    },
  ],
  challenges: [
    {
      title: "Privacy Settings Checkup",
      description: "Go through your accounts and lock down who can see and contact you.",
      duration: "20 min",
      icon: "lock",
      color: "#7B5EA7",
      category: "Privacy",
      premium: false,
      steps: [
        "Pick one app or game you use the most.",
        "Open Settings and find Privacy or Safety.",
        "Set your account to private and limit who can message or tag you.",
        "Turn off location sharing and remove any personal info from your bio.",
        "Repeat for one more app and show a trusted adult what you changed.",
      ],
      tips: ["If you can't find a setting, search the app's help for \"privacy\".", "Check again after app updates, since settings can reset."],
      successCriteria: "Two apps are set to private with location off, and a trusted adult has seen the changes.",
    },
    {
      title: "Fact-Check Friday",
      description: "Investigate one viral post or video using the SIFT method.",
      duration: "15 min",
      icon: "search",
      color: "#2D7DD2",
      category: "Technology",
      premium: false,
      steps: [
        "Find a surprising post, photo or claim you saw online.",
        "Stop: don't share it yet.",
        "Investigate who posted it and look for the same story on trusted sites.",
        "Use a reverse image search if it has a photo.",
        "Decide: true, false or can't tell. Tell a friend or adult what you found.",
      ],
      tips: ["Be extra careful with posts that make you angry or scared.", "If you can't verify it, don't share it."],
      successCriteria: "You checked one claim with at least two sources and reached a decision.",
    },
    {
      title: "The Great Unplug",
      description: "Spend an evening without social media or games and see how it feels.",
      duration: "3 hours",
      icon: "moon",
      color: "#3A7D6B",
      category: "Wellness",
      premium: false,
      steps: [
        "Choose an evening and tell your friends you'll be offline.",
        "Put your phone and tablet in another room.",
        "Do something offline: sport, music, cooking, drawing or a long chat.",
        "Notice how you feel at the start and at the end.",
        "Write down or tell someone one thing you noticed.",
      ],
      tips: ["Plan the activity before you start, so you don't get bored.", "Ask a friend or sibling to do it with you."],
      successCriteria: "You went three hours offline and reflected on how it felt.",
    },
  ],
  assessments: [
    {
      title: "My Social and Gaming Smarts",
      shortTitle: "Social & Gaming",
      description: "See how well you handle chats, games, passwords and what's real online.",
      icon: "message-circle",
      color: "#7B5EA7",
      duration: "~4 min",
      questions: [
        { question: "Someone you only know from a game asks for your Snapchat or phone number.", category: "Safety", options: [
          { label: "Say no and tell a trusted adult", score: 3 },
          { label: "Say no but don't tell anyone", score: 2 },
          { label: "Share if they seem nice", score: 0 },
          { label: "Share but only my username", score: 1 },
        ] },
        { question: "Who can see your main social media account?", category: "Privacy", options: [
          { label: "Only friends I know in real life", score: 3 },
          { label: "Friends and some people I've met online", score: 1 },
          { label: "Anyone", score: 0 },
          { label: "I don't know", score: 0 },
        ] },
        { question: "A friend's group chat turns mean toward someone.", category: "Communication", options: [
          { label: "I speak up, leave or support the person, and tell an adult if needed", score: 3 },
          { label: "I stay quiet but don't join in", score: 1 },
          { label: "I join in so I'm not the target", score: 0 },
          { label: "I screenshot it and share it", score: 0 },
        ] },
        { question: "How do you check something shocking you see online?", category: "Digital Footprint", options: [
          { label: "I check the source and other websites before sharing", score: 3 },
          { label: "I ask a friend", score: 1 },
          { label: "I share it if it looks real", score: 0 },
          { label: "I don't check", score: 0 },
        ] },
        { question: "How do you protect your game and app accounts?", category: "Scams", options: [
          { label: "Unique passwords and 2FA", score: 3 },
          { label: "A strong password, but I reuse it", score: 1 },
          { label: "Simple password I can remember", score: 0 },
          { label: "I've shared my password with a friend", score: 0 },
        ] },
        { question: "How do you feel after a long time online?", category: "Wellness", options: [
          { label: "I notice and take breaks when I feel off", score: 3 },
          { label: "Sometimes I notice", score: 2 },
          { label: "I usually keep going", score: 1 },
          { label: "I can't stop easily", score: 0 },
        ] },
      ],
    },
  ],
};
