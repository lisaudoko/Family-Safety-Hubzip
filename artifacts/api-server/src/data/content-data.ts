// Initial content for the challenges, assessments and agreement_rules tables.
// Generated once from the retired mobile bundle (artifacts/mobile/data/seed.ts, since deleted; see git history)
// and inserted on server start ONLY when those tables are empty (see
// lib/content-seed.ts). After that the database is the source of truth: edit
// rows there, not here.

export interface ChallengeSeed {
  id: string;
  title: string;
  description: string;
  duration: string;
  iconName: string;
  color: string;
  category: string;
  isPremium: boolean;
  steps: string[];
  tips?: string[];
  successCriteria?: string;
}

export interface AssessmentSeed {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  iconName: string;
  color: string;
  duration: string;
  questions: {
    id: string;
    question: string;
    options: { label: string; score: number }[];
    category: string;
  }[];
}

export interface AgreementRuleSeed {
  id: string;
  category: string;
  rule: string;
  ageBands: string[];
}

export const CHALLENGE_SEED: ChallengeSeed[] = [
  {
    "id": "ch1",
    "title": "Screen-Free Saturday",
    "description": "Spend one entire Saturday without recreational screens — no social media, no gaming, no streaming. Phones for calls and navigation are allowed. Discover what your family does when screens disappear.",
    "duration": "1 day",
    "iconName": "sun",
    "color": "#F39C12",
    "category": "Wellness",
    "isPremium": false,
    "steps": [
      "Plan activities in advance so no one is bored",
      "Put all devices in a charging station first thing in the morning",
      "Cook a meal together as a family",
      "Spend at least 2 hours outdoors",
      "Reflect together at the end of the day on how it felt"
    ],
    "tips": [
      "Plan activities in advance so no one is bored — boredom is when people reach for devices",
      "Prepare a 'boredom box' with board games, craft supplies, or books",
      "Cook a meal together — it naturally fills 2–3 hours",
      "Go outside for at least 2 hours",
      "Tell extended family so they don't expect immediate text replies"
    ],
    "successCriteria": "All participating family members check in at end of day confirming no recreational screens."
  },
  {
    "id": "ch2",
    "title": "Dinner Without Devices",
    "description": "Keep all devices off the table and in another room for every dinner this week. No checking phones between bites. Just conversation.",
    "duration": "7 days",
    "iconName": "coffee",
    "color": "#27AE60",
    "category": "Wellness",
    "isPremium": false,
    "steps": [
      "Set up a basket in the hallway for everyone's phones",
      "Hold device-free dinners every night this week",
      "Use conversation starters if silence feels awkward at first",
      "Let kids lead the conversation topics some nights",
      "Notice how dinner feels by day 7 compared to day 1"
    ],
    "tips": [
      "Put a basket in the hallway — everyone deposits their phone before sitting down",
      "Prepare conversation starter cards if silence feels awkward at first",
      "Make an exception for genuine emergencies only",
      "Let kids lead the conversation topics some nights",
      "Notice how different dinner feels by day 7 compared to day 1"
    ],
    "successCriteria": "Check in after each dinner confirming devices stayed out of the room."
  },
  {
    "id": "ch3",
    "title": "7-Day Outdoor Challenge",
    "description": "Get outside for at least 30 minutes every day for a week. Walk, bike, play, garden — anything counts as long as it is outdoors.",
    "duration": "7 days",
    "iconName": "map-pin",
    "color": "#3A7D6B",
    "category": "Wellness",
    "isPremium": true,
    "steps": [
      "Commit to at least 30 minutes outdoors every day",
      "Try a different outdoor activity each day",
      "Invite a neighbor or friend to join for accountability",
      "Take photos of things you notice outside",
      "Check in each day with your outdoor activity"
    ],
    "tips": [
      "It does not need to be a hike — a walk around the block counts",
      "Invite a neighbor or friend to join for accountability",
      "Take photos of things you notice outside — clouds, birds, interesting plants",
      "Try a different outdoor activity each day",
      "Going outside in rain is extra points for bravery"
    ],
    "successCriteria": "At least one family member checks in each day with their outdoor activity."
  },
  {
    "id": "ch4",
    "title": "Book Before Bed",
    "description": "Replace the last 30 minutes of screen time before bed with reading — any book, any genre, physical or e-ink reader only. Do this for 5 nights.",
    "duration": "5 days",
    "iconName": "book-open",
    "color": "#7B5EA7",
    "category": "Wellness",
    "isPremium": false,
    "steps": [
      "Pick a book each family member is excited to read",
      "Keep the book on your pillow so it is the first thing you see",
      "Read for the last 30 minutes before bed instead of screens",
      "Repeat for 5 nights",
      "Check in each night confirming you read instead of watched screens"
    ],
    "tips": [
      "Keep the book on your pillow so it is the first thing you see when lying down",
      "It does not have to be educational — comic books, graphic novels, and fiction all count",
      "E-ink Kindles are allowed (no backlit tablets)",
      "If you fall asleep reading, that is a win",
      "Let kids pick books about whatever they are into — even if it seems silly"
    ],
    "successCriteria": "Each participant checks in each night confirming they read instead of watched screens."
  },
  {
    "id": "ch5",
    "title": "Tech-Free Morning",
    "description": "No screens for the first 60 minutes after waking up — for the entire family — every day for 5 days. Start your morning with your own thoughts.",
    "duration": "5 days",
    "iconName": "sunrise",
    "color": "#E67E22",
    "category": "Wellness",
    "isPremium": false,
    "steps": [
      "Charge phones in the kitchen overnight",
      "Build a simple screen-free morning routine: stretch, make tea, sit quietly",
      "Keep screens off for the first 60 minutes after waking",
      "Notice your mood and energy compared to regular mornings",
      "Confirm each morning that the family stayed screen-free"
    ],
    "tips": [
      "Charge your phone in the kitchen overnight so it is not the first thing you reach for",
      "Replace phone-checking with a simple morning routine: stretch, make tea, sit quietly",
      "The news will still be there in an hour",
      "Notice your mood and energy on tech-free mornings vs. regular mornings",
      "This is hardest on day 1 and 2 — it gets easier"
    ],
    "successCriteria": "Family confirms no screens for first 60 minutes each morning."
  },
  {
    "id": "ch6",
    "title": "Family Game Night",
    "description": "Host a dedicated family game night — board games, card games, or outdoor games only. No screens involved. Do this twice this week.",
    "duration": "7 days",
    "iconName": "play-circle",
    "color": "#8E44AD",
    "category": "Social",
    "isPremium": false,
    "steps": [
      "Let each family member pick one game per session",
      "Set up snacks to make it feel like an event",
      "Host your first screen-free game night",
      "Host a second game night later in the week",
      "Keep it friendly — connection over winning"
    ],
    "tips": [
      "Let each family member pick one game per session so everyone is invested",
      "Snacks make everything better — make it feel like an event",
      "Keep it friendly — the goal is connection, not winning",
      "Classics that work well: Uno, Catan, Ticket to Ride, Codenames, Bananagrams",
      "Younger children: Sequence for Kids, Sleeping Queens, Outfoxed"
    ],
    "successCriteria": "Family completes two game nights with no screens during play time."
  },
  {
    "id": "ch7",
    "title": "Digital Kindness Week",
    "description": "Every day this week, each family member performs one intentional act of digital kindness — a genuine compliment, a check-in message to a friend, or sharing something helpful. Log each one.",
    "duration": "7 days",
    "iconName": "heart",
    "color": "#E91E8C",
    "category": "Social",
    "isPremium": false,
    "steps": [
      "Each family member performs one act of digital kindness daily",
      "Leave a sincere comment on someone's post",
      "Message a friend you haven't spoken to in a while",
      "Share something useful with no agenda",
      "Log each act of kindness throughout the week"
    ],
    "tips": [
      "A sincere comment on someone's post counts more than a like",
      "Message a friend you haven't spoken to in a while",
      "Share a useful article with no agenda",
      "Write a genuine review for a small business you like",
      "Send a voice note instead of a text to someone — it feels more personal"
    ],
    "successCriteria": "Each participant logs their daily act of digital kindness."
  },
  {
    "id": "ch8",
    "title": "Password Security Audit",
    "description": "Spend one family session reviewing and strengthening your digital security: update weak passwords, enable two-factor authentication on key accounts, and check for any accounts you no longer use.",
    "duration": "1 day",
    "iconName": "shield",
    "color": "#4A90A4",
    "category": "Privacy",
    "isPremium": true,
    "steps": [
      "Set up a password manager and stop reusing passwords",
      "Update weak passwords on priority accounts",
      "Enable two-factor authentication on email, banking, and social media",
      "Check haveibeenpwned.com for breached accounts",
      "Delete accounts you no longer use"
    ],
    "tips": [
      "Use a password manager like 1Password or Bitwarden — do not reuse passwords",
      "Priority accounts for 2FA: email, banking, Apple/Google ID, social media",
      "Test if your email has been in a data breach: haveibeenpwned.com",
      "Delete accounts you no longer use — they are security liabilities",
      "Make it a family event — do it together over pizza"
    ],
    "successCriteria": "Parent confirms family completed the security audit together."
  }
];

export const ASSESSMENT_SEED: AssessmentSeed[] = [
  {
    "id": "social-media",
    "title": "Social Media Readiness",
    "shortTitle": "Social Media",
    "description": "Gauge how ready your family is for social media — privacy, safety, and healthy habits.",
    "iconName": "share-2",
    "color": "#7B5EA7",
    "duration": "~5 min",
    "questions": [
      {
        "id": "aq1",
        "question": "Does your child know not to share their home address online?",
        "options": [
          {
            "label": "Yes, we've discussed this clearly",
            "score": 3
          },
          {
            "label": "I think so, but we haven't talked about it directly",
            "score": 1
          },
          {
            "label": "I'm not sure",
            "score": 0
          },
          {
            "label": "No, this hasn't come up",
            "score": 0
          }
        ],
        "category": "Privacy"
      },
      {
        "id": "aq2",
        "question": "Does your child know how to block and report someone online?",
        "options": [
          {
            "label": "Yes, they know how on all their platforms",
            "score": 3
          },
          {
            "label": "Yes, but only on some platforms",
            "score": 2
          },
          {
            "label": "We've talked about it but haven't practiced",
            "score": 1
          },
          {
            "label": "No, we haven't covered this",
            "score": 0
          }
        ],
        "category": "Safety"
      },
      {
        "id": "aq3",
        "question": "Can your child identify a phishing or scam message?",
        "options": [
          {
            "label": "Yes, we've practiced identifying scams together",
            "score": 3
          },
          {
            "label": "They have a general idea",
            "score": 2
          },
          {
            "label": "We haven't specifically discussed this",
            "score": 1
          },
          {
            "label": "No, I don't think they know what to look for",
            "score": 0
          }
        ],
        "category": "Scams"
      },
      {
        "id": "aq4",
        "question": "Does your child feel comfortable coming to you if something uncomfortable happens online?",
        "options": [
          {
            "label": "Yes, they have come to me before and/or I'm confident they would",
            "score": 3
          },
          {
            "label": "I think so, but I'm not certain",
            "score": 2
          },
          {
            "label": "Probably not — they tend to handle things alone",
            "score": 1
          },
          {
            "label": "No, they would likely not tell me",
            "score": 0
          }
        ],
        "category": "Communication"
      },
      {
        "id": "aq5",
        "question": "Are your child's social media accounts set to private?",
        "options": [
          {
            "label": "Yes, all accounts are private and we review settings regularly",
            "score": 3
          },
          {
            "label": "Yes, most are private",
            "score": 2
          },
          {
            "label": "I'm not sure about all of them",
            "score": 1
          },
          {
            "label": "No, or my child doesn't have social media yet",
            "score": 0
          }
        ],
        "category": "Privacy"
      },
      {
        "id": "aq6",
        "question": "Does your family have agreed-upon screen time limits?",
        "options": [
          {
            "label": "Yes, we have clear limits that everyone follows",
            "score": 3
          },
          {
            "label": "We have guidelines but they're not consistently enforced",
            "score": 2
          },
          {
            "label": "We've talked about it but don't have firm limits",
            "score": 1
          },
          {
            "label": "No, screen time is not currently limited",
            "score": 0
          }
        ],
        "category": "Wellness"
      },
      {
        "id": "aq7",
        "question": "Does your child understand that online content can be permanent?",
        "options": [
          {
            "label": "Yes, we've had specific conversations about digital footprints",
            "score": 3
          },
          {
            "label": "They have a general idea",
            "score": 2
          },
          {
            "label": "Probably not fully",
            "score": 1
          },
          {
            "label": "No, this hasn't been discussed",
            "score": 0
          }
        ],
        "category": "Digital Footprint"
      },
      {
        "id": "aq8",
        "question": "Does your child know what to do if they see something inappropriate or harmful online?",
        "options": [
          {
            "label": "Yes, we have a clear plan they know well",
            "score": 3
          },
          {
            "label": "They know to tell me, but we haven't detailed the steps",
            "score": 2
          },
          {
            "label": "Probably not — this hasn't come up",
            "score": 1
          },
          {
            "label": "No, we haven't discussed this",
            "score": 0
          }
        ],
        "category": "Safety"
      },
      {
        "id": "aq9",
        "question": "Have you reviewed the age requirements for apps and platforms your child uses?",
        "options": [
          {
            "label": "Yes, I actively manage which apps they can use",
            "score": 3
          },
          {
            "label": "I've checked some but not all",
            "score": 2
          },
          {
            "label": "Not recently",
            "score": 1
          },
          {
            "label": "No, I haven't checked platform age requirements",
            "score": 0
          }
        ],
        "category": "Safety"
      },
      {
        "id": "aq10",
        "question": "Does your family have a technology agreement or shared device rules?",
        "options": [
          {
            "label": "Yes, we have a written or formal agreement",
            "score": 3
          },
          {
            "label": "We have informal verbal rules",
            "score": 2
          },
          {
            "label": "We've discussed rules but nothing formal",
            "score": 1
          },
          {
            "label": "No, we don't have any formal agreement",
            "score": 0
          }
        ],
        "category": "Communication"
      }
    ]
  },
  {
    "id": "screen-time",
    "title": "Screen Time Habits",
    "shortTitle": "Screen Time",
    "description": "See how balanced your family's screen time is and where small routines could help.",
    "iconName": "clock",
    "color": "#4A90A4",
    "duration": "~5 min",
    "questions": [
      {
        "id": "st1",
        "question": "Does your family have device-free times during the day (like meals or bedtime)?",
        "options": [
          {
            "label": "Yes, and we stick to them consistently",
            "score": 3
          },
          {
            "label": "Yes, but we're not always consistent",
            "score": 2
          },
          {
            "label": "We've talked about it but haven't set any",
            "score": 1
          },
          {
            "label": "No, screens are allowed anytime",
            "score": 0
          }
        ],
        "category": "Wellness"
      },
      {
        "id": "st2",
        "question": "Are screens kept out of bedrooms overnight?",
        "options": [
          {
            "label": "Yes, devices charge outside bedrooms every night",
            "score": 3
          },
          {
            "label": "Usually, with occasional exceptions",
            "score": 2
          },
          {
            "label": "Rarely — devices often stay in bedrooms",
            "score": 1
          },
          {
            "label": "No, devices are always in bedrooms",
            "score": 0
          }
        ],
        "category": "Wellness"
      },
      {
        "id": "st3",
        "question": "Does your child take regular breaks from screens for physical activity?",
        "options": [
          {
            "label": "Yes, active breaks are part of every day",
            "score": 3
          },
          {
            "label": "Most days they get active time",
            "score": 2
          },
          {
            "label": "Only occasionally",
            "score": 1
          },
          {
            "label": "Rarely or never",
            "score": 0
          }
        ],
        "category": "Wellness"
      },
      {
        "id": "st4",
        "question": "Do you use built-in screen time tools or app timers to manage device use?",
        "options": [
          {
            "label": "Yes, they're set up and we review them together",
            "score": 3
          },
          {
            "label": "Yes, but I don't check them often",
            "score": 2
          },
          {
            "label": "I've looked into them but not set them up",
            "score": 1
          },
          {
            "label": "No, I don't use any tools",
            "score": 0
          }
        ],
        "category": "Safety"
      },
      {
        "id": "st5",
        "question": "Do you talk with your child about how screen time makes them feel?",
        "options": [
          {
            "label": "Yes, we check in about this regularly",
            "score": 3
          },
          {
            "label": "Sometimes, when something comes up",
            "score": 2
          },
          {
            "label": "Rarely",
            "score": 1
          },
          {
            "label": "No, we haven't discussed feelings around screens",
            "score": 0
          }
        ],
        "category": "Communication"
      },
      {
        "id": "st6",
        "question": "Is there a screen-free wind-down routine before bed?",
        "options": [
          {
            "label": "Yes, screens are off well before bedtime",
            "score": 3
          },
          {
            "label": "Usually, but it varies",
            "score": 2
          },
          {
            "label": "Occasionally",
            "score": 1
          },
          {
            "label": "No, screens are often used right up to sleep",
            "score": 0
          }
        ],
        "category": "Wellness"
      },
      {
        "id": "st7",
        "question": "Are weekends balanced between screen time and offline activities?",
        "options": [
          {
            "label": "Yes, we keep a healthy balance",
            "score": 3
          },
          {
            "label": "Mostly balanced",
            "score": 2
          },
          {
            "label": "Weekends skew heavily toward screens",
            "score": 1
          },
          {
            "label": "No, weekends are mostly screen time",
            "score": 0
          }
        ],
        "category": "Wellness"
      },
      {
        "id": "st8",
        "question": "Have you and your child agreed on screen time limits together?",
        "options": [
          {
            "label": "Yes, we set the limits as a family",
            "score": 3
          },
          {
            "label": "I set them and explained why",
            "score": 2
          },
          {
            "label": "There are limits but they weren't discussed",
            "score": 1
          },
          {
            "label": "No, there are no agreed limits",
            "score": 0
          }
        ],
        "category": "Communication"
      },
      {
        "id": "st9",
        "question": "Do you talk as a family about the content and apps everyone spends time on?",
        "options": [
          {
            "label": "Yes, we regularly share what we watch and play",
            "score": 3
          },
          {
            "label": "Sometimes",
            "score": 2
          },
          {
            "label": "Rarely",
            "score": 1
          },
          {
            "label": "No, we don't discuss it",
            "score": 0
          }
        ],
        "category": "Communication"
      },
      {
        "id": "st10",
        "question": "Does your child have offline hobbies they enjoy regularly?",
        "options": [
          {
            "label": "Yes, several they're passionate about",
            "score": 3
          },
          {
            "label": "Yes, at least one regular hobby",
            "score": 2
          },
          {
            "label": "Not really, but they're open to it",
            "score": 1
          },
          {
            "label": "No, free time is mostly screens",
            "score": 0
          }
        ],
        "category": "Wellness"
      }
    ]
  },
  {
    "id": "cyberbullying",
    "title": "Cyberbullying Awareness",
    "shortTitle": "Cyberbullying",
    "description": "Check whether your child can recognize, respond to, and recover from cyberbullying.",
    "iconName": "shield",
    "color": "#E07B39",
    "duration": "~5 min",
    "questions": [
      {
        "id": "cb1",
        "question": "Does your child know what cyberbullying looks like?",
        "options": [
          {
            "label": "Yes, we've discussed examples clearly",
            "score": 3
          },
          {
            "label": "They have a general idea",
            "score": 2
          },
          {
            "label": "We've mentioned it briefly",
            "score": 1
          },
          {
            "label": "No, we haven't covered this",
            "score": 0
          }
        ],
        "category": "Safety"
      },
      {
        "id": "cb2",
        "question": "Would your child tell you if they were being bullied online?",
        "options": [
          {
            "label": "Yes, I'm confident they would",
            "score": 3
          },
          {
            "label": "I think so, but I'm not certain",
            "score": 2
          },
          {
            "label": "Probably not — they'd handle it alone",
            "score": 1
          },
          {
            "label": "No, they likely wouldn't tell me",
            "score": 0
          }
        ],
        "category": "Communication"
      },
      {
        "id": "cb3",
        "question": "Does your child know how to block and report a bully on their platforms?",
        "options": [
          {
            "label": "Yes, they know how on all their apps",
            "score": 3
          },
          {
            "label": "Yes, on some apps",
            "score": 2
          },
          {
            "label": "We've talked about it but not practiced",
            "score": 1
          },
          {
            "label": "No, they don't know how",
            "score": 0
          }
        ],
        "category": "Safety"
      },
      {
        "id": "cb4",
        "question": "Does your child understand they shouldn't retaliate against an online bully?",
        "options": [
          {
            "label": "Yes, we've discussed why retaliating makes it worse",
            "score": 3
          },
          {
            "label": "They generally understand",
            "score": 2
          },
          {
            "label": "We haven't really covered this",
            "score": 1
          },
          {
            "label": "No, they might fight back online",
            "score": 0
          }
        ],
        "category": "Safety"
      },
      {
        "id": "cb5",
        "question": "Does your child know to save evidence (like screenshots) of bullying?",
        "options": [
          {
            "label": "Yes, they know how and why to keep records",
            "score": 3
          },
          {
            "label": "They have a rough idea",
            "score": 2
          },
          {
            "label": "We haven't discussed this",
            "score": 1
          },
          {
            "label": "No, they'd likely just delete it",
            "score": 0
          }
        ],
        "category": "Digital Footprint"
      },
      {
        "id": "cb6",
        "question": "Have you discussed what to do if they witness someone else being bullied?",
        "options": [
          {
            "label": "Yes, they know how to support and report it",
            "score": 3
          },
          {
            "label": "We've touched on it",
            "score": 2
          },
          {
            "label": "Not really",
            "score": 1
          },
          {
            "label": "No, we haven't discussed bystander situations",
            "score": 0
          }
        ],
        "category": "Communication"
      },
      {
        "id": "cb7",
        "question": "Does your child understand that being bullied is never their fault?",
        "options": [
          {
            "label": "Yes, we've reinforced this clearly",
            "score": 3
          },
          {
            "label": "I believe they understand",
            "score": 2
          },
          {
            "label": "We haven't emphasized it",
            "score": 1
          },
          {
            "label": "No, they might blame themselves",
            "score": 0
          }
        ],
        "category": "Wellness"
      },
      {
        "id": "cb8",
        "question": "Have you talked about being kind online and not bullying others?",
        "options": [
          {
            "label": "Yes, kindness online is an ongoing conversation",
            "score": 3
          },
          {
            "label": "We've discussed it a few times",
            "score": 2
          },
          {
            "label": "Only briefly",
            "score": 1
          },
          {
            "label": "No, we haven't discussed their own behavior",
            "score": 0
          }
        ],
        "category": "Safety"
      },
      {
        "id": "cb9",
        "question": "Do you regularly check in about your child's online social experiences?",
        "options": [
          {
            "label": "Yes, we talk about it often",
            "score": 3
          },
          {
            "label": "Sometimes",
            "score": 2
          },
          {
            "label": "Rarely",
            "score": 1
          },
          {
            "label": "No, I don't ask about their online life",
            "score": 0
          }
        ],
        "category": "Communication"
      },
      {
        "id": "cb10",
        "question": "Does your child know which trusted adults they can turn to beyond you?",
        "options": [
          {
            "label": "Yes, they can name several trusted adults",
            "score": 3
          },
          {
            "label": "Yes, at least one besides me",
            "score": 2
          },
          {
            "label": "They're unsure",
            "score": 1
          },
          {
            "label": "No, they don't know who else to turn to",
            "score": 0
          }
        ],
        "category": "Safety"
      }
    ]
  }
];

export const AGREEMENT_RULE_SEED: AgreementRuleSeed[] = [
  {
    "id": "r1",
    "category": "Time",
    "rule": "Screen time ends at least 1 hour before bedtime",
    "ageBands": [
      "6-9",
      "10-13",
      "14-17"
    ]
  },
  {
    "id": "r2",
    "category": "Time",
    "rule": "No phones at the dinner table",
    "ageBands": [
      "6-9",
      "10-13",
      "14-17"
    ]
  },
  {
    "id": "r3",
    "category": "Time",
    "rule": "Homework and chores come before screen time",
    "ageBands": [
      "6-9",
      "10-13",
      "14-17"
    ]
  },
  {
    "id": "r4",
    "category": "Safety",
    "rule": "Never share home address, school name, or phone number online",
    "ageBands": [
      "6-9",
      "10-13",
      "14-17"
    ]
  },
  {
    "id": "r5",
    "category": "Safety",
    "rule": "Tell a parent if anything or anyone online makes me uncomfortable",
    "ageBands": [
      "6-9",
      "10-13",
      "14-17"
    ]
  },
  {
    "id": "r6",
    "category": "Safety",
    "rule": "No talking to strangers online without parent permission",
    "ageBands": [
      "6-9",
      "10-13"
    ]
  },
  {
    "id": "r7",
    "category": "Privacy",
    "rule": "Ask before posting photos that include other family members",
    "ageBands": [
      "10-13",
      "14-17"
    ]
  },
  {
    "id": "r8",
    "category": "Privacy",
    "rule": "All social media accounts stay on private settings",
    "ageBands": [
      "10-13",
      "14-17"
    ]
  },
  {
    "id": "r9",
    "category": "Respect",
    "rule": "Treat others online the same way I would in person",
    "ageBands": [
      "6-9",
      "10-13",
      "14-17"
    ]
  },
  {
    "id": "r10",
    "category": "Respect",
    "rule": "No recording or sharing images/videos of others without their permission",
    "ageBands": [
      "10-13",
      "14-17"
    ]
  },
  {
    "id": "r11",
    "category": "Devices",
    "rule": "Devices stay in common areas, not bedrooms at night",
    "ageBands": [
      "6-9",
      "10-13"
    ]
  },
  {
    "id": "r12",
    "category": "Devices",
    "rule": "Parents may review content on shared family devices",
    "ageBands": [
      "6-9",
      "10-13"
    ]
  }
];
