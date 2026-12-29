import type { KidBandContent } from "./kid-content-types";

/**
 * Ages 14-17. Treats teens as capable, with real stakes and real examples:
 * reputation, images and consent, manipulation, sextortion, money scams, mental
 * health and AI. Non-graphic, non-judgmental, and always ends with a clear
 * "here is what to do and who can help". Ends with trusted-adult and
 * confidential-support pointers rather than scare tactics.
 */
export const band1417: KidBandContent = {
  band: "14-17",
  code: "b3",
  courses: [
    {
      title: "Your Digital Reputation",
      category: "Privacy",
      description: "Your online footprint follows you to college, jobs and relationships. Learn to shape it, protect your privacy and handle images and consent.",
      level: "intermediate",
      icon: "user-check",
      color: "#7B5EA7",
      premium: false,
      lessons: [
        {
          title: "Your Footprint and Your Future",
          minutes: 8,
          intro: "Colleges, employers and teams do look people up. You don't need a perfect profile, just one you'd stand behind.",
          sections: [
            { type: "text", heading: "Who looks, and what they find", content: "Admissions officers, coaches and employers sometimes search applicants. They aren't looking for perfection. They're looking for judgment. Posts that show cruelty, discrimination, or reckless behavior can cost opportunities, even years later." },
            { type: "text", heading: "Search yourself", content: "Search your own name in quotes, with and without your city or school. Check images too. Whatever shows up is what others see. Remove or untag what you don't want, and ask friends to take down posts that tag you badly." },
            { type: "tip", icon: "eye", content: "Your best protection is a pause. Before you post or comment in anger, wait. Most regretted posts are written in under a minute." },
            { type: "text", heading: "Build the positive side", content: "A footprint isn't just risk. Projects, volunteering, creative work and thoughtful comments are an asset. A few good public things beat a blank profile." },
          ],
          takeaways: [
            "People do look you up, and they look for judgment, not perfection",
            "Search your own name regularly and clean up what you can",
            "Pause before posting when you're upset, and build something positive",
          ],
          quiz: [
            { question: "What are colleges and employers mostly looking for when they search you?", options: ["A flawless profile", "Signs of good judgment", "Your follower count", "Your exact location"], answer: 1, explanation: "They're checking for judgment and character, not perfection." },
            { question: "What is a smart first step to manage your reputation?", options: ["Delete every account", "Search your own name and see what shows up", "Make everything public", "Ignore it"], answer: 1, explanation: "Seeing what others see lets you fix problems." },
            { question: "Most regretted posts are made when...", options: ["You're calm and thinking", "You're upset or reacting fast", "You've slept well", "You've asked a friend"], answer: 1, explanation: "Heat-of-the-moment posts are the most regretted. Pause first." },
          ],
        },
        {
          title: "Images, Consent and the Law",
          minutes: 9,
          intro: "Sharing intimate images raises serious legal and emotional risks. Know the law, know your rights, and know what to do if something is shared without consent.",
          sections: [
            { type: "text", heading: "The legal reality", content: "In many places, creating, sending, requesting or keeping nude or sexual images of anyone under 18 is a crime, even if it's a picture of yourself and even if both people agree. Laws vary by location, but the risks are real for teens. Ask a trusted adult or look up your local law if you aren't sure." },
            { type: "text", heading: "Consent is ongoing and can be withdrawn", content: "You never owe anyone a photo. Pressure, guilt trips, \"if you loved me\" and repeated asking are not consent. Equally, you must never share someone else's private image. Forwarding it is also harmful and often illegal." },
            { type: "tip", icon: "life-buoy", content: "If a private image of you was shared or you are being pressured: you didn't do anything to deserve it. Save evidence, don't reply, tell a trusted adult, and report it. Services like Take It Down (takeitdown.ncmec.org) can help get images removed." },
            { type: "text", heading: "Once it's sent, you lose control", content: "Even apps that delete messages can't stop screenshots or recordings. The only fully safe image is one that never leaves your device." },
          ],
          takeaways: [
            "Sexual images of under-18s are illegal to create, send or keep in many places",
            "Nobody is owed a photo, and pressure is not consent",
            "If an image is shared or you're pressured: you're not in trouble, tell a trusted adult and report it",
          ],
          quiz: [
            { question: "Someone keeps asking you for a photo and says you'd send one if you loved them. This is...", options: ["Normal in relationships", "Pressure, and you can say no", "Proof of trust", "Only a joke"], answer: 1, explanation: "Guilt and repeated asking are pressure. You can always say no." },
            { question: "A friend receives a private image of someone from your school. What's the right move?", options: ["Forward it to a few people", "Don't share it, and report or tell a trusted adult", "Post it with a joke", "Save it in case"], answer: 1, explanation: "Sharing it is harmful and often illegal. Report and support the person." },
            { question: "An intimate image of you was shared without consent. What should you do?", options: ["Blame yourself and stay quiet", "Save evidence, tell a trusted adult and report it", "Send one back", "Delete everything and say nothing"], answer: 1, explanation: "It's not your fault. Get support and use removal tools and reporting." },
          ],
        },
        {
          title: "Privacy Settings and Location",
          minutes: 7,
          intro: "Apps collect a lot about you. Learn to control what is public, who can find you and where your data goes.",
          sections: [
            { type: "text", heading: "What apps know", content: "Many apps track location, contacts, browsing and purchases, then use or sell it for ads. Free usually means you're the product. You can't stop everything, but you can limit a lot." },
            { type: "text", heading: "A quick privacy audit", content: "• Set accounts to private where possible\n• Turn off precise location unless needed\n• Check who can tag, message and find you by phone number\n• Review which apps have camera, mic and contacts access\n• Remove apps you don't use" },
            { type: "tip", icon: "map-pin", content: "Live location sharing is risky with people you don't know well. Share with a few trusted people, for a set time, and stop afterward." },
            { type: "text", heading: "Public Wi-Fi and links", content: "Avoid logging in to sensitive accounts on public Wi-Fi. Be cautious with links and QR codes from unknown senders, since they can take you to fake login pages." },
          ],
          takeaways: [
            "Apps collect and sell data, so limit what they can see",
            "Audit privacy, location and app permissions regularly",
            "Be careful sharing live location and clicking unknown links",
          ],
          quiz: [
            { question: "Who should see your live location?", options: ["All your followers", "A few trusted people for a limited time", "Anyone nearby", "Everyone in your contacts"], answer: 1, explanation: "Limit live location to trusted people and stop sharing when you don't need it." },
            { question: "Why check app permissions?", options: ["To speed up your phone", "Apps may access your camera, mic and contacts without a real need", "To get updates", "To save storage"], answer: 1, explanation: "Remove permissions an app doesn't need." },
            { question: "A QR code from a stranger takes you to a login page. What's wise?", options: ["Log in quickly", "Don't enter details, since it may be fake", "Share it", "Use your main password"], answer: 1, explanation: "Fake login pages steal accounts. Go to the official site directly." },
          ],
        },
      ],
    },
    {
      title: "Relationships and Online Safety",
      category: "Safety",
      description: "How manipulation, grooming and sextortion actually work, how to spot unhealthy relationships and exactly what to do when something goes wrong.",
      level: "advanced",
      icon: "heart",
      color: "#C0392B",
      premium: false,
      lessons: [
        {
          title: "How Manipulation and Grooming Work",
          minutes: 9,
          intro: "People who want to exploit teens online follow a pattern. Knowing the steps makes it easy to spot, and to get out early.",
          sections: [
            { type: "text", heading: "The pattern", content: "1. Contact: they find you through games, social media or group chats.\n2. Trust: lots of attention, compliments and \"I understand you like no one else.\"\n3. Isolation: they suggest moving to private chat and keeping things secret.\n4. Pressure: requests for photos, favors or money, with guilt or threats if you refuse." },
            { type: "text", heading: "Anyone can be targeted", content: "This happens to smart, confident teens. Manipulators are skilled and often pretend to be your age. Falling for it says nothing bad about you. It says they were practised." },
            { type: "tip", icon: "flag", content: "Red flags: love bombing, secrets, moving platforms, gifts, requests for photos, and \"you can't tell anyone.\" Any one of these is enough to stop and tell someone." },
            { type: "text", heading: "Getting out", content: "You can stop at any step. Stop replying, save evidence, block, report in the app and tell a trusted adult. If someone is in immediate danger, call your local emergency number." },
          ],
          takeaways: [
            "Grooming follows steps: contact, trust, isolation, pressure",
            "Secrets and moving to private chats are major red flags",
            "You can stop at any time, and telling is the way out",
          ],
          quiz: [
            { question: "Which is a classic grooming red flag?", options: ["Someone asks about your favorite game", "Someone asks you to keep your chats secret", "A friend shares a meme", "A teacher emails you"], answer: 1, explanation: "Secrecy is how manipulators avoid being caught." },
            { question: "Who gets targeted by online manipulators?", options: ["Only young kids", "Anyone, including confident teens", "Only people who are lonely", "Only people who ignore rules"], answer: 1, explanation: "Anyone can be targeted. It's not about being careless." },
            { question: "You realize someone has been pressuring you. What's the best first move?", options: ["Keep chatting to be polite", "Stop replying, save evidence and tell a trusted adult", "Send them what they want", "Delete the app and say nothing"], answer: 1, explanation: "Stop, save proof, block, report and get an adult involved." },
          ],
        },
        {
          title: "Healthy and Unhealthy Online Relationships",
          minutes: 8,
          intro: "Dating and close friendships now happen on phones. Here's how to tell care from control.",
          sections: [
            { type: "text", heading: "What healthy looks like", content: "Respect for your \"no\", trust, space to see friends and have privacy, and comfort being yourself. You feel better, not worse, after talking." },
            { type: "text", heading: "Digital warning signs of control", content: "• Demanding your passwords or to check your phone\n• Tracking your location constantly\n• Getting angry when you don't reply right away\n• Telling you who you can talk to\n• Pressuring you to share things you're not comfortable with\n• Threatening to post private stuff" },
            { type: "tip", icon: "users", content: "A good test: would you be comfortable telling a close friend how this person treats you online? If the answer is no, pay attention to why." },
            { type: "text", heading: "Breakups and sharing", content: "After a breakup, nobody has the right to share your private messages or images. If someone threatens that, it's abuse, and you can report it and get support. Don't retaliate in kind." },
          ],
          takeaways: [
            "Healthy relationships respect your privacy, your \"no\", and your friends",
            "Tracking, password demands and threats are control, not love",
            "Threatening to share private content is abuse, so get support",
          ],
          quiz: [
            { question: "Which is a sign of control?", options: ["Your partner asks about your day", "Your partner demands your passwords and tracks you", "Your partner gives you space", "Your partner likes your posts"], answer: 1, explanation: "Demanding passwords and tracking are controlling behaviors, even if framed as love." },
            { question: "After a breakup, an ex threatens to post private messages. What now?", options: ["Do what they say", "Save evidence, report, and tell a trusted adult", "Post theirs in return", "Ignore it"], answer: 1, explanation: "That's abuse. Report it and get support. Retaliating makes things worse." },
            { question: "A healthy partner will...", options: ["Get upset if you see friends", "Respect your \"no\"", "Need to know where you are", "Read your messages"], answer: 1, explanation: "Respect for boundaries is the foundation." },
          ],
        },
        {
          title: "Sextortion and Blackmail: What to Do",
          minutes: 8,
          intro: "Sextortion, where someone threatens to share images unless you pay or send more, is one of the fastest-growing crimes against teens. It's not your fault, and there's a way out.",
          sections: [
            { type: "text", heading: "How it usually starts", content: "A new account, often with an attractive photo, befriends you and moves to a private chat. They send an image first and ask for one back. Once you send something, or they pretend you did, they threaten to send it to your followers and family unless you pay or send more." },
            { type: "text", heading: "What to do (the steps that work)", content: "1. Stop. Do not pay and do not send more. Paying rarely ends it and usually leads to more demands.\n2. Don't delete the chat. Screenshot the account, messages and any payment details.\n3. Block and report the account in the app.\n4. Tell a trusted adult. It's the hardest step and the most important one.\n5. Report to the NCMEC CyberTipline (report.cybertip.org) or your local police, and use Take It Down (takeitdown.ncmec.org) to get images removed." },
            { type: "tip", icon: "life-buoy", content: "Many victims have gone through this, and the shame is what blackmailers rely on. Telling someone breaks their power. If you feel hopeless, contact a crisis line right away: in the US call or text 988. Elsewhere, local emergency services or a crisis line can help." },
            { type: "text", heading: "Why paying doesn't work", content: "The person doing this is usually part of an organised group running the same script on many teens. They don't stop when paid. They know you're scared and push harder." },
          ],
          takeaways: [
            "Sextortion is a crime, and you are the victim, not the one in trouble",
            "Don't pay or send more; save evidence, block, report and tell a trusted adult",
            "Take It Down and the CyberTipline help; a crisis line is there if you're struggling",
          ],
          quiz: [
            { question: "Someone threatens to share an image unless you send money. What should you do?", options: ["Pay to make it stop", "Stop, save evidence, block, report and tell a trusted adult", "Send more photos", "Argue with them"], answer: 1, explanation: "Paying doesn't end it. Report and get a trusted adult involved." },
            { question: "Who is at fault in a sextortion case?", options: ["The teen who sent the image", "The person who is blackmailing", "Nobody", "The platform only"], answer: 1, explanation: "Blackmail is a crime committed by the blackmailer." },
            { question: "What can help remove an image that was shared?", options: ["Nothing", "Services like Take It Down", "Deleting your account", "Asking the blackmailer nicely"], answer: 1, explanation: "Take It Down and platform reporting can help get images removed." },
          ],
        },
      ],
    },
    {
      title: "Mind, Money and AI",
      category: "Wellness",
      description: "Look after your mental health online, spot money scams aimed at teens, and understand AI, deepfakes and misinformation.",
      level: "advanced",
      icon: "activity",
      color: "#3A7D6B",
      premium: true,
      lessons: [
        {
          title: "Social Media and Your Mental Health",
          minutes: 8,
          intro: "Feeds are designed to hold your attention. Learn how they work on you and how to use them without losing sleep, focus or confidence.",
          sections: [
            { type: "text", heading: "How feeds hook you", content: "Infinite scroll, notifications and variable rewards (you never know when the next like arrives) work like a slot machine for your attention. That's not a personal weakness. It's design." },
            { type: "text", heading: "Signs to take notice of", content: "• Checking constantly or feeling anxious without your phone\n• Going to bed later because of scrolling\n• Feeling worse about your body, life or friends after browsing\n• Losing interest in things you used to enjoy" },
            { type: "tip", icon: "sliders", content: "Take control: turn off non-essential notifications, set app limits, use a night mode and unfollow anything that makes you feel worse. Curate your feed on purpose." },
            { type: "text", heading: "When it's more than a habit", content: "If you feel low, hopeless or anxious for more than a couple of weeks, talk to a trusted adult, school counselor or doctor. If you ever think about harming yourself, contact a crisis line immediately: in the US call or text 988. Elsewhere, call your local emergency number or helpline. You deserve support." },
          ],
          takeaways: [
            "Feeds are built to keep you scrolling, so use settings to fight back",
            "Notice how you feel after using an app, and unfollow what drags you down",
            "If you feel low for weeks, reach out; crisis lines like 988 (US) are there anytime",
          ],
          quiz: [
            { question: "Why can a feed be hard to put down?", options: ["You lack willpower", "It's designed with infinite scroll and unpredictable rewards", "Phones are addictive", "Everyone else does it"], answer: 1, explanation: "Design features are built to hold your attention." },
            { question: "Which is a helpful habit?", options: ["Keep all notifications on", "Unfollow accounts that make you feel worse", "Scroll in bed", "Compare yourself to influencers"], answer: 1, explanation: "Curating your feed protects your mood." },
            { question: "You've felt hopeless for weeks. What should you do?", options: ["Wait it out alone", "Talk to a trusted adult or counselor and use a crisis line if needed", "Post about it publicly only", "Ignore it"], answer: 1, explanation: "Help is available, and reaching out is a strength." },
          ],
        },
        {
          title: "Scams, Fake Jobs and Money Traps",
          minutes: 8,
          intro: "Teens are prime targets for scams: fake jobs, crypto schemes, ticket fraud, and \"friends\" who need money. Here's how they work.",
          sections: [
            { type: "text", heading: "Scams aimed at teens", content: "• Fake job offers that pay you to \"process payments\" (you're actually laundering money)\n• Too-good-to-be-true gig work or investments, including crypto\n• Ticket, sneaker or account sales that never arrive\n• A friend's hacked account asking for urgent money\n• Giveaways that ask for a small fee or your login" },
            { type: "text", heading: "Money-mule warning", content: "If a job asks you to receive money and send it on, or use your bank account for someone else, it's a crime scheme. Teens have been prosecuted. Walk away and tell an adult." },
            { type: "tip", icon: "alert-triangle", content: "Red flags: urgency, secrecy, payment by gift card, crypto or transfer, and a promise of easy money. Real opportunities don't pressure you." },
            { type: "text", heading: "Protect yourself", content: "Verify by contacting the real company or friend another way. Use payment methods with buyer protection. Never give card numbers, codes or logins to people who contact you first." },
          ],
          takeaways: [
            "Easy money, urgency and gift-card or crypto payment signal a scam",
            "Receiving and forwarding money for someone is a crime, even if you didn't know",
            "Verify through another channel before sending money or details",
          ],
          quiz: [
            { question: "A \"job\" asks you to receive payments and forward most of them. What is it?", options: ["A great side hustle", "A money-mule scam", "A normal business", "A tax rule"], answer: 1, explanation: "That's laundering money. Refuse and tell an adult." },
            { question: "A friend messages that they're stuck abroad and need money now. What do you do?", options: ["Send it quickly", "Contact them another way to check first", "Send half", "Ignore forever"], answer: 1, explanation: "Their account may be hacked. Verify through a call or in person." },
            { question: "Which payment method is a scam red flag?", options: ["Credit card with buyer protection", "Gift cards or crypto to a stranger", "Cash in person", "A trusted checkout"], answer: 1, explanation: "Scammers prefer payment you can't reverse." },
          ],
        },
        {
          title: "AI, Deepfakes and Misinformation",
          minutes: 9,
          intro: "AI is now part of school, creativity and, sadly, deception. Learn to use it well, spot fakes and avoid harming others.",
          sections: [
            { type: "text", heading: "Using AI responsibly", content: "AI tools can help you learn, code and create. Use them as a tutor: ask for explanations, check facts, and follow your school's rules on disclosure. Handing in AI work as your own is academic dishonesty, and detectors and teachers are getting better at spotting it." },
            { type: "text", heading: "Deepfakes and harm", content: "AI can create fake images, voices and videos of real people. Making or sharing sexual or humiliating deepfakes of anyone, especially classmates, is harmful and can be a serious crime. If it happens to you, save evidence, report it to the platform and school, tell a trusted adult and use Take It Down." },
            { type: "tip", icon: "search", content: "To check media: look at the source, search for the original, look for glitches (hands, text, lighting), and see if trusted outlets report it. If it's designed to make you furious, slow down." },
            { type: "text", heading: "Voice scams", content: "AI can clone a voice from a short clip. If a family member calls in a panic asking for money, hang up and call them back on their normal number. Some families agree a code word for emergencies." },
          ],
          takeaways: [
            "Use AI to learn, and be honest about when you used it",
            "Creating or sharing harmful deepfakes hurts people and can be a crime",
            "Verify shocking media and urgent voice requests through another channel",
          ],
          quiz: [
            { question: "A classmate's fake explicit image made by AI is going around. What should you do?", options: ["Share it", "Don't share, report it and support the person", "Comment on it", "Ignore it"], answer: 1, explanation: "Sharing deepens the harm. Report and support the victim." },
            { question: "You get a panicked call that sounds like your sibling asking for money. What's smart?", options: ["Send money at once", "Hang up and call them back on their usual number", "Ask them to text a photo", "Do nothing forever"], answer: 1, explanation: "AI voice cloning exists. Verify through a trusted channel." },
            { question: "Is handing in AI-written work as your own OK?", options: ["Yes, always", "No, not when your school's rules say otherwise", "Yes, if it's short", "Yes, if no one finds out"], answer: 1, explanation: "Follow your school's AI rules and be honest about your sources." },
          ],
        },
      ],
    },
  ],
  challenges: [
    {
      title: "Google Yourself",
      description: "Audit your own online footprint and clean up what you can.",
      duration: "20 min",
      icon: "search",
      color: "#7B5EA7",
      category: "Privacy",
      premium: false,
      steps: [
        "Search your full name in quotes, plus your school or city.",
        "Check the Images tab and any old accounts that appear.",
        "List anything you'd rather not be public.",
        "Untag yourself, delete posts, or ask friends to remove items.",
        "Write down one positive thing you'd like to add (a project, volunteering, a hobby).",
      ],
      tips: ["Also search your usernames and email address.", "Use each platform's \"download your data\" tool to see what they hold."],
      successCriteria: "You searched yourself, cleaned up at least one thing and have a positive goal.",
    },
    {
      title: "Spot the Scam",
      description: "Learn the scam patterns by examining three real-looking examples and teaching one to someone.",
      duration: "25 min",
      icon: "alert-triangle",
      color: "#C0392B",
      category: "Safety",
      premium: false,
      steps: [
        "Find three examples of scam messages (check your spam folder or the FTC and ScamWatch websites).",
        "For each, list the red flags: urgency, odd links, payment type, too-good-to-be-true.",
        "Explain one scam to a family member or friend.",
        "Set up 2FA on at least one important account.",
      ],
      tips: ["Never click links in a scam example. Only look.", "Search for the scam's text to find it reported online."],
      successCriteria: "You identified red flags in three scams, taught one, and turned on 2FA.",
    },
    {
      title: "Digital Detox Day",
      description: "Spend a day with apps limited and see what changes.",
      duration: "1 day",
      icon: "moon",
      color: "#3A7D6B",
      category: "Wellness",
      premium: false,
      steps: [
        "Pick a day and turn off notifications for social apps.",
        "Set a time limit (like 1 hour) on the apps that take the most time.",
        "Charge your phone outside your bedroom that night.",
        "Note your mood, focus and sleep.",
        "Decide one habit you'll keep.",
      ],
      tips: ["Plan something you enjoy for the time you save.", "Tell friends so they don't worry when you're slow to reply."],
      successCriteria: "You completed the day and chose one habit to keep.",
    },
  ],
  assessments: [
    {
      title: "My Digital Life Check",
      shortTitle: "Digital Life",
      description: "A private, honest check-in on your privacy, relationships, money habits and wellbeing online.",
      icon: "activity",
      color: "#7B5EA7",
      duration: "~5 min",
      questions: [
        { question: "How private is your main social media account?", category: "Privacy", options: [
          { label: "Private, with people I know and location off", score: 3 },
          { label: "Private but I accept some people I don't know", score: 1 },
          { label: "Public, but I'm careful what I post", score: 1 },
          { label: "Public and I share a lot", score: 0 },
        ] },
        { question: "Someone online pressures you for a photo or tells you to keep it secret.", category: "Safety", options: [
          { label: "I'd stop, save evidence, block and tell a trusted adult", score: 3 },
          { label: "I'd block them but not tell anyone", score: 2 },
          { label: "I'd probably argue with them", score: 0 },
          { label: "I'm not sure what I'd do", score: 0 },
        ] },
        { question: "Before you post something, you...", category: "Digital Footprint", options: [
          { label: "Think about how it could look in a few years", score: 3 },
          { label: "Sometimes pause and think", score: 2 },
          { label: "Rarely think about it", score: 1 },
          { label: "Post fast and delete later if needed", score: 0 },
        ] },
        { question: "You get a message offering easy money or a free giveaway if you log in.", category: "Scams", options: [
          { label: "Ignore, report and warn a friend", score: 3 },
          { label: "Check it out by searching for reviews first", score: 2 },
          { label: "Try it with a small amount", score: 0 },
          { label: "Click to see what it is", score: 0 },
        ] },
        { question: "How do you and a trusted adult talk about your online life?", category: "Communication", options: [
          { label: "I know who to talk to and I do when needed", score: 3 },
          { label: "I know someone, but I rarely talk", score: 2 },
          { label: "I'd talk only if it was serious", score: 1 },
          { label: "I don't have anyone", score: 0 },
        ] },
        { question: "How does your time online affect your sleep and mood?", category: "Wellness", options: [
          { label: "I manage it well and use limits when needed", score: 3 },
          { label: "It sometimes cuts into my sleep", score: 2 },
          { label: "It often affects my sleep or mood", score: 1 },
          { label: "It really affects me and I can't stop", score: 0 },
        ] },
      ],
    },
  ],
};
