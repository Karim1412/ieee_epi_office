// This is the branch's original letter. Separate paragraphs with an empty line.
const original=`# From Zero to a Legacy ❤️

Everything we have accomplished would have been impossible without our chemistry, our spirit, and above all, our love of belonging.

We started from zero. With nothing but ambition, passion, and a vision, we began collecting people, building a community, sharing the fundamentals of IEEE, and trying to make others believe in something that was still being built. We worked to attract people, inspire them, and make them feel that IEEE was more than just a membership. It was a family worth belonging to.

It was never easy. Not even close.

Two ambitious young men started with a dream, and somehow, they managed to convince more than 150 students to become part of that dream. Step by step, they built something that would eventually make its mark locally. But deep down, their ambition had always been bigger. They wanted to shine nationally. They wanted to prove that what started within the walls of EPI could stand proudly among the best.

The journey was far from perfect. We failed. We faced disappointments, doubts, pressure, exhausting moments, and challenges that sometimes made everything seem impossible. There were moments when things didn't go as planned, when the results didn't reflect the effort, and when the road ahead seemed longer than ever.

But somehow, every time life tested this team, it came back stronger.

Every failure became a lesson. Every disappointment became motivation. Every difficult moment brought us closer together. And whenever we had a reason to give up, we found a hundred more reasons to keep going.

That is what made this group special. Not the titles, not the awards, not the recognition, but the exceptional spirit that kept us moving forward even when nobody could guarantee that we would make it.

And today, when we look back, we realize that we have become so much more than what we once dreamed of being.

We didn't just build a Student Branch. We built a community, a culture, a family, and a legacy. We turned strangers into teammates, teammates into friends, and ambitious students into people who dared to dream bigger.

To every member who believed, every volunteer who sacrificed their time, every leader who carried responsibility, every person who worked behind the scenes, and everyone who contributed even in the smallest way: **this victory belongs to you.**

Be proud. Be incredibly proud of what we have built together.

Because one day, when new generations walk through the doors of EPI and proudly wear the IEEE name, they might see the achievements, the awards, and the reputation. But behind all of that, there will always be a story. A story of people who started with almost nothing, refused to settle, stood together through every storm, and turned their dreams into a legacy.

**We came from zero. We faced everything. We stood together. And we made history.**

With love, pride, and endless gratitude,

**IEEE EPI Student Branch ❤️**`

export const [letterTitle,...paragraphs]=original.slice(2).split('\n\n')
