// ============================================================================
// DOOMSDAY: Are You Ready? — Question Bank
// All 40 questions (10 per category) cover existing MCU films, series, and
// classic Marvel Comics lore, with zero Avengers: Doomsday spoilers.
// ============================================================================

const QUIZ_CATEGORIES = {
  avengers: {
    id: "avengers",
    title: "The Avengers & Infinity Saga",
    shortTitle: "Infinity Saga",
    subtitle: "Thanos, the Infinity Stones & Endgame",
    icon: "💎",
    questions: [
      {
        question: "Which Infinity Stone was housed inside Loki's scepter before being placed in Vision's forehead?",
        options: ["Mind Stone", "Space Stone", "Reality Stone", "Soul Stone"],
        answer: "Mind Stone",
        funFact: "Hydra scientists used Loki's scepter to unlock Wanda and Pietro Maximoff's powers in Sokovia."
      },
      {
        question: "On which planet does Thanos sacrifice Gamora to obtain the Soul Stone in Avengers: Infinity War?",
        options: ["Vormir", "Titan", "Xandar", "Morag"],
        answer: "Vormir",
        funFact: "The Red Skull was cursed to serve as the Stonekeeper on Vormir after touching the Tesseract in 1945."
      },
      {
        question: "What is the name of the forge-world where Thor has Stormbreaker crafted by Eitri?",
        options: ["Nidavellir", "Sakaar", "Svartalfheim", "Jotunheim"],
        answer: "Nidavellir",
        funFact: "Stormbreaker is one of the few weapons in the MCU capable of summoning the Bifrost Bridge."
      },
      {
        question: "How many possible futures did Doctor Strange view on Titan before finding only one where the Avengers win?",
        options: ["14,000,605", "1,999,999", "616,000", "7,000,012"],
        answer: "14,000,605",
        funFact: "Doctor Strange had to surrender the Time Stone to spare Tony Stark so that exact timeline could unfold."
      },
      {
        question: "Which Avenger is the first to successfully wield the Stark-built Nano Gauntlet in Avengers: Endgame?",
        options: ["Bruce Banner (Smart Hulk)", "Tony Stark", "Thor Odinson", "Clint Barton"],
        answer: "Bruce Banner (Smart Hulk)",
        funFact: "Smart Hulk specifically tried to bring Natasha Romanoff back during his snap, though the Soul Stone refused."
      },
      {
        question: "Which Infinity Stone is also known as the Aether, first appearing in Thor: The Dark World?",
        options: ["Reality Stone", "Power Stone", "Time Stone", "Space Stone"],
        answer: "Reality Stone",
        funFact: "Unlike the other Infinity Stones, the Reality Stone originally manifested as a dark, shifting fluid."
      },
      {
        question: "In Avengers: Endgame, which year do Tony Stark, Steve Rogers, Bruce Banner, and Scott Lang travel back to for the New York Time Heist?",
        options: ["2012", "2014", "2015", "2013"],
        answer: "2012",
        funFact: "The accidental escape of 2012 Loki with the Tesseract during that heist kicked off the entire Loki series."
      },
      {
        question: "What metal is Captain America's iconic circular shield primarily made from?",
        options: ["Vibranium", "Adamantium", "Uru", "Promethium"],
        answer: "Vibranium",
        funFact: "Howard Stark used every last scrap of Wakandan Vibranium he had in 1943 to forge that prototype shield."
      },
      {
        question: "What phrase did Tony Stark whisper back to Thanos right before snapping his fingers in Avengers: Endgame?",
        options: [
          "\"And I... am Iron Man.\"",
          "\"Avengers, assemble.\"",
          "\"We won, Mr. Stark.\"",
          "\"Part of the journey is the end.\""
        ],
        answer: "\"And I... am Iron Man.\"",
        funFact: "Editor Jeffrey Ford suggested the callback line during post-production, echoing the final line of 2008's Iron Man."
      },
      {
        question: "Who was the very first Guardian of the Galaxy shown holding the Power Stone bare-handed in the 2014 film?",
        options: ["Peter Quill (Star-Lord)", "Drax the Destroyer", "Groot", "Rocket Raccoon"],
        answer: "Peter Quill (Star-Lord)",
        funFact: "Peter Quill only survived holding the Power Stone because his father, Ego, was an ancient Celestial."
      }
    ]
  },

  multiverse: {
    id: "multiverse",
    title: "Multiverse & Multiverse Saga",
    shortTitle: "Multiverse Saga",
    subtitle: "Loki, Kang, Doctor Strange & What If...?",
    icon: "🌀",
    questions: [
      {
        question: "What organization monitors the Sacred Timeline and prunes branching variants in Loki?",
        options: [
          "The Time Variance Authority (TVA)",
          "S.W.O.R.D.",
          "The Illuminati",
          "The Council of Kangs"
        ],
        answer: "The Time Variance Authority (TVA)",
        funFact: "In Marvel Comics, TVA agents famously look like clones of longtime Marvel editor Mark Gruenwald."
      },
      {
        question: "At the end of Loki Season 1, who reveals himself as the creator of the TVA at the Citadel at the End of Time?",
        options: ["He Who Remains", "Immortus", "Victor Timely", "Rama-Tut"],
        answer: "He Who Remains",
        funFact: "He Who Remains originally ended a Multiversal War among his variants by weaponizing the entity Alioth."
      },
      {
        question: "What is the official designation of the main MCU universe according to Earth-838's Illuminati in Doctor Strange in the Multiverse of Madness?",
        options: ["Earth-616", "Earth-199999", "Earth-1610", "Earth-828"],
        answer: "Earth-616",
        funFact: "Earth-616 is also the historic designation for Marvel's primary comic book continuity, coined in 1983."
      },
      {
        question: "In Doctor Strange in the Multiverse of Madness, what forbidden spellbook corrupts Wanda Maximoff?",
        options: [
          "The Darkhold",
          "The Book of Vishanti",
          "The Book of Cagliostro",
          "The Tome of Agamotto"
        ],
        answer: "The Darkhold",
        funFact: "Wanda ultimately destroys every copy of the Darkhold across the multiverse by bringing down Mount Wundagore."
      },
      {
        question: "What catastrophic event occurs when two universes collide, destroying one or both realities?",
        options: ["An Incursion", "A Nexus Event", "A Convergence", "A Snap"],
        answer: "An Incursion",
        funFact: "Doctor Strange's third eye at the end of Multiverse of Madness is a side effect of using the Darkhold to stop an incursion."
      },
      {
        question: "In Spider-Man: No Way Home, what device does Doctor Strange use to trap the multiversal spell gone wrong?",
        options: [
          "The Macchina di Kadavus",
          "The Eye of Agamotto",
          "The Sling Ring",
          "The Crimson Bands"
        ],
        answer: "The Macchina di Kadavus",
        funFact: "Green Goblin blows up the Macchina di Kadavus with a pumpkin bomb, tearing open the sky above the Statue of Liberty."
      },
      {
        question: "Who narrates the animated multiverse anthology series What If...? while swearing not to interfere?",
        options: [
          "The Watcher (Uatu)",
          "Kang the Conqueror",
          "The Living Tribunal",
          "Eternity"
        ],
        answer: "The Watcher (Uatu)",
        funFact: "Uatu breaks his oath in Season 1 to recruit the Guardians of the Multiverse against Infinity Ultron."
      },
      {
        question: "At the end of Loki Season 2, what cosmic structure does Loki weave the dying timeline branches into?",
        options: [
          "A glowing green tree resembling Yggdrasil",
          "A giant Golden Loom",
          "A black-hole singularity",
          "The Bifrost Citadel"
        ],
        answer: "A glowing green tree resembling Yggdrasil",
        funFact: "Loki's green temporal magic echoes both his Asgardian sorcerer heritage and the World Tree of Norse myth."
      },
      {
        question: "Which Kang variant in Ant-Man and the Wasp: Quantumania is exiled inside the Quantum Realm?",
        options: ["Kang the Conqueror", "Scarlet Centurion", "Mister Gryphon", "Iron Lad"],
        answer: "Kang the Conqueror",
        funFact: "Janet van Dyne helped shrink and trap his Multiversal Engine Core once she discovered his true history."
      },
      {
        question: "In Deadpool & Wolverine, what term does the TVA use for a single vital hero whose death causes a universe to decay?",
        options: ["Anchor Being", "Nexus Being", "Prime Variant", "Sentinel Core"],
        answer: "Anchor Being",
        funFact: "Earth-10005 began slowly dying after the sacrifice of its Anchor Being, Logan, in 2017's Logan."
      }
    ]
  },

  f4xmen: {
    id: "f4xmen",
    title: "Fantastic Four & X-Men",
    shortTitle: "F4 & X-Men",
    subtitle: "Comic origins & cinematic legacy",
    icon: "⚡",
    questions: [
      {
        question: "What cosmic phenomenon grants Reed Richards, Sue Storm, Johnny Storm, and Ben Grimm their powers in classic comic lore?",
        options: [
          "Cosmic rays during a spaceflight",
          "A gamma bomb test",
          "Terrigen Mist exposure",
          "A Quantum Realm portal"
        ],
        answer: "Cosmic rays during a spaceflight",
        funFact: "The Fantastic Four #1 in 1961 launched the modern Marvel Universe and introduced Stan Lee and Jack Kirby's flagship family."
      },
      {
        question: "What is the name of the Manhattan skyscraper that serves as the Fantastic Four's iconic headquarters?",
        options: ["The Baxter Building", "Avengers Tower", "Oscorp Tower", "Sanctum Sanctorum"],
        answer: "The Baxter Building",
        funFact: "Reed Richards' lab inside the Baxter Building houses a portal to the Negative Zone and the team's Fantasti-Car."
      },
      {
        question: "Which alien world-devourer first appeared in Fantastic Four #48, accompanied by his herald the Silver Surfer?",
        options: ["Galactus", "Annihilus", "Thanos", "Ego"],
        answer: "Galactus",
        funFact: "Jack Kirby originally invented the Silver Surfer on his own because he thought a cosmic god needed an equally majestic herald."
      },
      {
        question: "Which mutant hero's skeleton and claws are bonded with the virtually indestructible metal Adamantium?",
        options: ["Wolverine (Logan)", "Colossus", "Sabretooth", "Cable"],
        answer: "Wolverine (Logan)",
        funFact: "Adamantium was originally created in Marvel Comics by Dr. Myron MacLain while trying to replicate Captain America's shield."
      },
      {
        question: "What is the name of the telepathic detection machine Charles Xavier uses inside the X-Mansion?",
        options: ["Cerebro", "J.A.R.V.I.S.", "H.E.R.B.I.E.", "Danger Room"],
        answer: "Cerebro",
        funFact: "\"Cerebro\" means \"brain\" in Spanish and Portuguese, fitting Professor X's status as the world's greatest telepath."
      },
      {
        question: "In The Marvels post-credits scene, Monica Rambeau wakes up in an alternate universe alongside which blue-furred X-Men scientist?",
        options: ["Hank McCoy (Beast)", "Nightcrawler", "Mystique", "Forge"],
        answer: "Hank McCoy (Beast)",
        funFact: "Kelsey Grammer reprised his role as Beast from X-Men: The Last Stand and Days of Future Past for that cameo."
      },
      {
        question: "Which member of the Fantastic Four famously shouts \"It's clobberin' time!\" before jumping into battle?",
        options: ["Ben Grimm (The Thing)", "Johnny Storm", "Reed Richards", "Franklin Richards"],
        answer: "Ben Grimm (The Thing)",
        funFact: "Ben Grimm's catchphrase originally started as a sarcastic joke in early comics before becoming his signature battle cry."
      },
      {
        question: "What is the name of the interdimensional council made up entirely of Reed Richards variants across the multiverse?",
        options: [
          "The Council of Reeds",
          "The Illuminati",
          "The Future Foundation",
          "The Starjammers"
        ],
        answer: "The Council of Reeds",
        funFact: "Three members of the Council of Reeds even wielded Infinity Gauntlets from their own home universes."
      },
      {
        question: "Which X-Men villain is a master of magnetism and has a long, complicated friendship with Professor Charles Xavier?",
        options: ["Magneto (Erik Lehnsherr)", "Apocalypse", "Mister Sinister", "Stryker"],
        answer: "Magneto (Erik Lehnsherr)",
        funFact: "Magneto's signature helmet is specifically lined to block telepathic intrusion from Professor X and Emma Frost."
      },
      {
        question: "What is the name of the holographic combat training facility hidden beneath Xavier's School for Gifted Youngsters?",
        options: ["The Danger Room", "The Vault", "The Astral Plane", "The Negative Zone"],
        answer: "The Danger Room",
        funFact: "In Joss Whedon's Astonishing X-Men, the Danger Room gained sentience and became a character named Danger."
      }
    ]
  },

  doom: {
    id: "doom",
    title: "Doctor Doom & Latveria",
    shortTitle: "Doctor Doom",
    subtitle: "The ruler of Latveria & comic lore",
    icon: "🛡️",
    questions: [
      {
        question: "What is Doctor Doom's full birth name in Marvel Comics?",
        options: [
          "Victor von Doom",
          "Victor Werner von Damme",
          "Nathaniel Richards",
          "Kristoff Vernard"
        ],
        answer: "Victor von Doom",
        funFact: "Victor von Doom was born to a Romani tribe in the fictional European nation of Latveria."
      },
      {
        question: "What is the name of the Eastern European nation Doctor Doom rules as absolute monarch?",
        options: ["Latveria", "Sokovia", "Genosha", "Symkaria"],
        answer: "Latveria",
        funFact: "Latveria's capital city is Doomstadt, watched over by Castle Doom from the mountainside above."
      },
      {
        question: "At which New York university did Victor von Doom and Reed Richards first become bitter rivals?",
        options: [
          "Empire State University",
          "Columbia University",
          "MIT",
          "Culver University"
        ],
        answer: "Empire State University",
        funFact: "Victor blamed Reed for a lab explosion there that scarred his face, even though Reed warned him his math was flawed."
      },
      {
        question: "Doctor Doom is famous for combining unmatched scientific genius with mastery of what other discipline?",
        options: [
          "Mystic sorcery",
          "Celestial cosmic power",
          "Quantum shrinking",
          "Pym Particle alchemy"
        ],
        answer: "Mystic sorcery",
        funFact: "Doom once competed alongside Doctor Strange in a tournament held by the Vishanti, earning Strange's help to free his mother's soul."
      },
      {
        question: "What iconic robotic doubles does Doctor Doom deploy across the globe so enemies never know if they face the real Victor?",
        options: ["Doombots", "Ultron Sentries", "Iron Legionnaires", "Life Model Decoys"],
        answer: "Doombots",
        funFact: "Doombots are programmed so realistically that many of them genuinely believe they are the real Doctor Doom until proven otherwise."
      },
      {
        question: "In the 2015 comic event Secret Wars, what supreme title does Doctor Doom claim after saving remnants of the multiverse on Battleworld?",
        options: ["God Emperor Doom", "Sorcerer Eternal", "Kang Prime", "Baron of Latveria"],
        answer: "God Emperor Doom",
        funFact: "During Secret Wars, Doom channeled the stolen omnipotent power of the Beyonders with Doctor Strange as his Sheriff."
      },
      {
        question: "What tragedy happened to Victor von Doom's mother, Cynthia, that drove his lifelong obsession with magic?",
        options: [
          "Her soul was claimed by Mephisto",
          "She was banished to the Negative Zone",
          "She perished in Sokovia",
          "She became a Herald of Galactus"
        ],
        answer: "Her soul was claimed by Mephisto",
        funFact: "In the classic graphic novel Triumph and Torment, Doom and Doctor Strange descend into Mephisto's realm together to rescue her soul."
      },
      {
        question: "Who is Doctor Doom's loyal goddaughter, the genius daughter of Reed Richards and Sue Storm?",
        options: ["Valeria Richards", "Morgan Stark", "Cassie Lang", "Kamala Khan"],
        answer: "Valeria Richards",
        funFact: "Doom helped safely deliver Valeria when Reed was unavailable, earning the right to name her after his first love."
      },
      {
        question: "What is the signature color of the hooded cloak Doctor Doom wears over his titanium battle armor?",
        options: ["Forest green", "Crimson red", "Royal purple", "Obsidian black"],
        answer: "Forest green",
        funFact: "Doom's iconic green cloak and iron mask were designed by Jack Kirby in Fantastic Four #5 (1962) to evoke a living skeleton clad in steel."
      },
      {
        question: "In the Marvel comic Infamous Iron Man, whose heroic mantle did Victor von Doom temporarily take up?",
        options: ["Iron Man", "Captain America", "Doctor Strange", "Black Panther"],
        answer: "Iron Man",
        funFact: "After Tony Stark fell into a coma following Civil War II, Doom forged a sleek silver Iron Man suit to try being a hero."
      }
    ]
  }
};
