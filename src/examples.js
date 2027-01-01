// The built-in texts are made up. Every reading below uses only what the text says.
const sample = `EXPOSED: What they don't want you to know about the new education policy.

A brave whistleblower has come forward with documents proving what many have suspected. The program was designed to benefit corporate donors at the expense of ordinary families.

"This is the biggest cover-up in a generation," said Dr. James Mitchell, a former advisor. "The data they showed the public was cherry-picked."

Social media is erupting. The hashtag has been shared over 2 million times. Parents are outraged. Teachers are walking out.

Yet the mainstream media remains silent. Ask yourself: why?

Share this before it gets taken down. Your children's future depends on spreading the truth.`;

export const EXAMPLES = [
  {
    id: "school", flavor: "cherry", name: "The cover-up", text: sample,
    result: {
      headline_rewrite: "There's a new education policy. A former advisor says the data shown to the public was cherry-picked.",
      techniques: [
        { name: "A secret, just for you", original: "EXPOSED: What they don't want you to know about the new education policy.", stripped: "There is a new education policy.", effect: "You feel let in on something. It never says who \"they\" are." },
        { name: "Hero words", original: "A brave whistleblower has come forward with documents proving what many have suspected.", stripped: "Someone has documents. The article doesn't show them.", effect: "\"Brave\" and \"proving\" settle the question before you've seen a page." },
        { name: "A motive with no source", original: "The program was designed to benefit corporate donors at the expense of ordinary families.", stripped: "The article says the program favors donors. It doesn't say how it knows.", effect: "An accusation is written as if it were background." },
        { name: "One voice, very loud", original: "\"This is the biggest cover-up in a generation,\" said Dr. James Mitchell, a former advisor.", stripped: "One former advisor calls it a cover-up.", effect: "The title lends weight to a comparison nobody could check." },
        { name: "Everybody's talking", original: "Social media is erupting. The hashtag has been shared over 2 million times.", stripped: "A hashtag was shared a lot.", effect: "A count of shares stands in for a reason to believe it." },
        { name: "Crowd pressure", original: "Parents are outraged. Teachers are walking out.", stripped: "Some parents and teachers object. The article doesn't say how many.", effect: "Calm starts to look like the odd reaction." },
        { name: "Silence as proof", original: "Yet the mainstream media remains silent. Ask yourself: why?", stripped: "The article says other outlets haven't covered this.", effect: "If nobody else reports it, that now counts as evidence for it." },
        { name: "Hurry", original: "Share this before it gets taken down.", stripped: "Nothing in the text says it will be taken down.", effect: "You share first and check later." },
        { name: "Your own children", original: "Your children's future depends on spreading the truth.", stripped: "Sharing it is up to you.", effect: "Doing nothing starts to feel like bad parenting." },
      ],
      holds: "This one holds. It's a claim somebody could check, by looking at the data.",
      side_a: {
        label: "The advisor's side",
        steelman: "People can only judge a policy on the numbers they're shown. If those numbers were picked to make it look good, the public agreed to something it never saw.",
        what_they_get_right: "Choosing which data to show can mislead people without a single false number.",
        what_they_leave_out: "Which data was left out, and what it would have changed.",
      },
      side_b: {
        label: "The policy's side",
        steelman: "Any public summary leaves most of the data out, because nobody would read it otherwise. Leaving something out isn't the same as hiding it.",
        what_they_get_right: "A short summary always involves choices.",
        what_they_leave_out: "Whether these choices all happened to point the same way.",
      },
      common_ground: "No real common ground in this text. It never gives the policy's side a turn to speak, so there's nothing to compare.",
      what_to_ask: [
        "What do the documents say, and who has seen them?",
        "Which data was left out?",
        "What does the policy change for a student?",
      ],
      clearframe_summary: "A former advisor says the public was shown selected data about an education policy. That can be checked. Almost everything else here is a reason to share it.",
    },
  },
  {
    id: "bill", flavor: "grape", name: "The bill", text: "BREAKING: Millions could lose coverage as lawmakers rush controversial bill",
    result: {
      headline_rewrite: "Lawmakers are working on a bill that affects coverage. The headline doesn't say who worked out the number.",
      techniques: [
        { name: "Hurry", original: "BREAKING:", stripped: "This is a headline.", effect: "You read it as an emergency before you know the subject." },
        { name: "A big maybe", original: "Millions could lose coverage", stripped: "Some people may lose coverage. It doesn't say how likely that is.", effect: "\"Millions\" stays with you and \"could\" doesn't." },
        { name: "A loaded verb", original: "rush controversial", stripped: "Lawmakers are moving a bill. Some people object to it.", effect: "You've been told it's reckless before you've been told what it is." },
      ],
    },
  },
  {
    id: "patriot", flavor: "berry", name: "The patriot", text: "Why every patriot needs to see this before it gets censored",
    result: {
      headline_rewrite: "Someone would like you to look at something. The headline doesn't say what.",
      techniques: [
        { name: "A test of who you are", original: "every patriot needs to see this", stripped: "The writer wants people to see this.", effect: "Scrolling past feels like failing a loyalty test." },
        { name: "Hurry", original: "before it gets censored", stripped: "Nothing here says who would censor it.", effect: "You click now because later might be too late." },
      ],
    },
  },
  {
    id: "deadline", flavor: "lime", name: "The deadline", text: "Scientists warn: 12 months to act or face irreversible consequences",
    result: {
      headline_rewrite: "Some scientists gave a 12-month deadline. The headline doesn't say for what, or how sure they are.",
      techniques: [
        { name: "Borrowed authority", original: "Scientists warn:", stripped: "Some scientists said this. It doesn't name them.", effect: "Arguing with the headline feels like arguing with science." },
        { name: "A ticking clock", original: "12 months to act", stripped: "There's a 12-month figure. It doesn't say where it comes from.", effect: "An exact number sounds like someone is certain." },
        { name: "No way back", original: "or face irreversible consequences", stripped: "It says some effects would be permanent. It doesn't name one.", effect: "Waiting for more information starts to feel dangerous." },
      ],
    },
  },
];
