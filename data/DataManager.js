// data/DataManager.js
const DataManager = {
    // Используем данные из отдельных файлов
    quotes: Quotes,
    grammarRules: GrammarRules,
    vocabulary: Vocabulary,

    // Генерация флэшкарточек (оставляем как было)
    generateFlashcards: function() {
        const baseCards = [
            { front: "I have been studying English for 5 years", back: "Present Perfect Continuous" },
            { front: "She has been working all day", back: "Present Perfect Continuous" },
            { front: "They had finished the project before the deadline", back: "Past Perfect" },
            { front: "I had never seen such a view before", back: "Past Perfect" },
            { front: "He had been waiting for two hours", back: "Past Perfect Continuous" },
            { front: "She had been reading before I arrived", back: "Past Perfect Continuous" },
            { front: "I was going to call you yesterday", back: "Future in the Past" },
            { front: "They were going to travel abroad", back: "Future in the Past" },
            { front: "I used to play football every weekend", back: "Used to" },
            { front: "She used to live in Paris", back: "Used to" },
            { front: "We would swim every summer", back: "Would for past habits" },
            { front: "My grandfather would tell stories", back: "Would for past habits" },
            { front: "I am used to waking up early", back: "Be used to" },
            { front: "She is used to working late", back: "Be used to" },
            { front: "He is always losing his keys", back: "Annoying habit" },
            { front: "She is always interrupting people", back: "Annoying habit" },
            { front: "I have been learning programming recently", back: "Present Perfect Continuous" },
            { front: "They had been talking before I came", back: "Past Perfect Continuous" },
            { front: "She had already finished dinner", back: "Past Perfect" },
            { front: "I was going to start a new course", back: "Future in the Past" }
        ];

        // Add generated cards
        const verbs = {
            "study": "studied", "learn": "learned", "read": "read", "write": "wrote",
            "watch": "watched", "play": "played", "build": "built", "create": "created",
            "design": "designed", "develop": "developed", "practice": "practiced",
            "improve": "improved", "understand": "understood", "remember": "remembered",
            "discover": "discovered"
        };
        const subjects = ["I", "You", "He", "She", "We", "They"];
        const times = ["yesterday", "last night", "two hours ago", "last week", "last year"];

        for (let i = 0; i < 120; i++) {
            let s = subjects[Math.floor(Math.random() * subjects.length)];
            let vBase = Object.keys(verbs)[Math.floor(Math.random() * Object.keys(verbs).length)];
            let vPast = verbs[vBase];
            let t = times[Math.floor(Math.random() * times.length)];
            baseCards.push({ front: `${s} ${vPast} ${t}`, back: "Past Simple" });
        }

        return this.shuffleFlashcards(baseCards);
    },

    shuffleFlashcards: function(cards) {
        // Group by back
        const groups = {};
        cards.forEach(card => {
            if (!groups[card.back]) groups[card.back] = [];
            groups[card.back].push(card);
        });

        // Shuffle each group
        for (let key in groups) {
            let arr = groups[key];
            for (let i = arr.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [arr[i], arr[j]] = [arr[j], arr[i]];
            }
            groups[key] = arr;
        }

        // Interleave groups
        const keys = Object.keys(groups);
        const balanced = [];
        let done = false;
        let index = 0;

        while (!done) {
            done = true;
            for (let k = 0; k < keys.length; k++) {
                const arr = groups[keys[k]];
                if (index < arr.length) {
                    balanced.push(arr[index]);
                    done = false;
                }
            }
            index++;
        }

        return balanced;
    },

    // Generate test questions
    generateTestQuestions: function(count = 50) {
        const questions = [];
        for (let i = 0; i < count; i++) {
            questions.push(this.getTestQuestion());
        }
        return this.shuffleArray(questions);
    },

    getTestQuestion: function() {
        const subjects = ["I", "You", "He", "She", "We", "They"];
        const verbs = ["study", "work", "play", "watch", "learn", "read", "write", "run", "walk", "talk"];
        const timePhrases = ["all day", "since morning", "for two hours", "lately", "recently"];
        
        const type = Math.floor(Math.random() * 5);
        let q, answer, options, explain;
        
        switch(type) {
            case 0: // Present Perfect Continuous
                const subject = subjects[Math.floor(Math.random() * subjects.length)];
                const verb = verbs[Math.floor(Math.random() * verbs.length)];
                const time = timePhrases[Math.floor(Math.random() * timePhrases.length)];
                q = `${subject} ___ ${this.getIngForm(verb)} ${time}.`;
                answer = (subject === "He" || subject === "She") ? "has been" : "have been";
                options = ["have been", "has been", "had been", "was"];
                explain = "Present Perfect Continuous: have/has been + -ing";
                break;
                
            case 1: // Past Perfect
                q = "They ___ finished the work before the deadline.";
                answer = "had";
                options = ["had", "have", "has", "were"];
                explain = "Past Perfect: had + past participle";
                break;
                
            case 2: // Past Perfect Continuous
                q = "She ___ been waiting for hours when he arrived.";
                answer = "had";
                options = ["had", "has", "have", "was"];
                explain = "Past Perfect Continuous: had been + -ing";
                break;
                
            case 3: // Future in the Past
                q = "I ___ going to call you yesterday.";
                answer = "was";
                options = ["was", "were", "am", "have"];
                explain = "Future in the Past: was/were going to";
                break;
                
            case 4: // Used to
                q = "He ___ live in London when he was young.";
                answer = "used to";
                options = ["used to", "use to", "was used to", "is used to"];
                explain = "Used to expresses past habits";
                break;
        }
        
        return { q, answer, options, explain };
    },

    shuffleArray: function(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    },

    getIngForm: function(verb) {
        const irregularIng = { "lie": "lying", "die": "dying", "tie": "tying" };
        if (irregularIng[verb]) return irregularIng[verb];
        if (verb.endsWith("ie")) return verb.slice(0, -2) + "ying";
        if (verb.endsWith("e") && !verb.endsWith("ee") && !verb.endsWith("oe") && !verb.endsWith("ye")) {
            return verb.slice(0, -1) + "ing";
        }
        const cvcPattern = /^[^aeiou]+[aeiou][^aeiou]$/;
        if (verb.length === 3 && cvcPattern.test(verb)) {
            return verb + verb.slice(-1) + "ing";
        }
        const doubleLConsonants = ["travel", "cancel", "label"];
        if (doubleLConsonants.includes(verb)) {
            return verb + "ling";
        }
        return verb + "ing";
    },

    getPastForm: function(verb) {
        const irregularPast = {
            "be": "been", "begin": "begun", "break": "broken", "bring": "brought",
            "build": "built", "buy": "bought", "choose": "chosen", "come": "come",
            "do": "done", "draw": "drawn", "drink": "drunk", "drive": "driven",
            "eat": "eaten", "fall": "fallen", "fly": "flown", "forget": "forgotten",
            "get": "gotten", "give": "given", "go": "gone", "grow": "grown",
            "have": "had", "hear": "heard", "hide": "hidden", "know": "known",
            "leave": "left", "lose": "lost", "make": "made", "meet": "met",
            "pay": "paid", "read": "read", "ride": "ridden", "run": "run",
            "say": "said", "see": "seen", "sell": "sold", "send": "sent",
            "sing": "sung", "sit": "sat", "sleep": "slept", "speak": "spoken",
            "stand": "stood", "swim": "swum", "take": "taken", "teach": "taught",
            "tell": "told", "think": "thought", "understand": "understood",
            "wear": "worn", "write": "written"
        };
        if (irregularPast[verb]) return irregularPast[verb];
        if (verb.endsWith("e")) return verb + "d";
        if (verb.endsWith("y") && !/[aeiou]y$/.test(verb)) return verb.slice(0, -1) + "ied";
        const cvcPattern = /^[^aeiou]+[aeiou][^aeiou]$/;
        if (verb.length === 3 && cvcPattern.test(verb)) return verb + verb.slice(-1) + "ed";
        return verb + "ed";
    }
};