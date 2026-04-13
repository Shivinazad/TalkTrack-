import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  await prisma.feedback.deleteMany()
  await prisma.message.deleteMany()
  await prisma.session.deleteMany()
  await prisma.progress.deleteMany()
  await prisma.scenario.deleteMany()
  await prisma.aiCharacter.deleteMany()

  const alexJohnson = await prisma.aiCharacter.create({
    data: {
      name: 'Alex Johnson',
      role: 'Employee',
      defaultEmotion: 'defensive',
      personality: JSON.stringify({
        traits: ['defensive', 'anxious', 'detail-focused'],
        tendencies: ['deflects', 'explains', 'gets quiet'],
      }),
      responseStyle: JSON.stringify({
        formality: 'professional',
        emotionalExpression: 'controlled',
        listeningLevel: 'low',
      }),
    },
  })

  const jordanSmith = await prisma.aiCharacter.create({
    data: {
      name: 'Jordan Smith',
      role: 'Employee Being Terminated',
      defaultEmotion: 'shocked',
      personality: JSON.stringify({
        traits: ['shocked', 'emotional', 'uncertain'],
        tendencies: ['silence', 'asks questions', 'seeks clarity'],
      }),
      responseStyle: JSON.stringify({
        formality: 'informal',
        emotionalExpression: 'high',
        listeningLevel: 'variable',
      }),
    },
  })

  const caseyWilliams = await prisma.aiCharacter.create({
    data: {
      name: 'Casey Williams',
      role: 'Team Member in Conflict',
      defaultEmotion: 'frustrated',
      personality: JSON.stringify({
        traits: ['frustrated', 'opinionated', 'passionate'],
        tendencies: ['disagrees', 'interrupts', 'pushes back'],
      }),
      responseStyle: JSON.stringify({
        formality: 'casual',
        emotionalExpression: 'high',
        listeningLevel: 'medium',
      }),
    },
  })

  const priyaShah = await prisma.aiCharacter.create({
    data: {
      name: 'Priya Shah',
      role: 'Employee Receiving Feedback',
      defaultEmotion: 'embarrassed',
      personality: JSON.stringify({
        traits: ['thoughtful', 'self-critical', 'prideful'],
        tendencies: ['withdraws', 'tries to explain', 'worries about reputation'],
      }),
      responseStyle: JSON.stringify({
        formality: 'professional',
        emotionalExpression: 'moderate',
        listeningLevel: 'medium',
      }),
    },
  })

  const taylorReed = await prisma.aiCharacter.create({
    data: {
      name: 'Taylor Reed',
      role: 'Employee Exploring Growth',
      defaultEmotion: 'reflective',
      personality: JSON.stringify({
        traits: ['ambitious', 'curious', 'restless'],
        tendencies: ['asks about growth', 'tests options', 'pushes for clarity'],
      }),
      responseStyle: JSON.stringify({
        formality: 'conversational',
        emotionalExpression: 'open',
        listeningLevel: 'high',
      }),
    },
  })

  const scenarios = [
    {
      title: 'Performance Review',
      description: 'Deliver critical feedback during an annual review with a defensive employee',
      category: 'Performance Management',
      difficulty: 'INTERMEDIATE' as const,
      estimatedTime: 10,
      aiCharacterId: alexJohnson.id,
      context:
        'It is annual review time. Alex has missed deadlines, delivered inconsistent quality, and is skeptical that the performance issues are as serious as you think. This is not the first time you have raised the concern.',
      objectives:
        'Clearly communicate the performance gap, stay calm when they defend themselves, and leave with a path forward that includes concrete next steps.',
    },
    {
      title: 'Termination',
      description: 'Navigate a termination conversation with empathy and clarity',
      category: 'Termination',
      difficulty: 'ADVANCED' as const,
      estimatedTime: 12,
      aiCharacterId: jordanSmith.id,
      context:
        'You have decided to terminate Jordan after repeated performance problems and a recent boundary issue. Jordan does not know the decision yet, and the conversation needs to be direct, respectful, and final.',
      objectives:
        'Deliver the decision clearly, answer the practical questions, avoid getting pulled into debating the outcome, and keep the tone humane.',
    },
    {
      title: 'Conflict Mediation',
      description: 'Help resolve a conflict between team members before it spreads',
      category: 'Team Leadership',
      difficulty: 'INTERMEDIATE' as const,
      estimatedTime: 12,
      aiCharacterId: caseyWilliams.id,
      context:
        'Casey has been clashing with another teammate over project direction and communication style. The conflict is starting to affect team trust, and you are meeting with Casey first.',
      objectives:
        'Understand their point of view, acknowledge the frustration without taking sides, and shift the conversation toward shared working agreements.',
    },
    {
      title: 'Difficult Feedback',
      description: 'Give same-day feedback on inappropriate workplace behavior',
      category: 'Feedback',
      difficulty: 'BEGINNER' as const,
      estimatedTime: 8,
      aiCharacterId: priyaShah.id,
      context:
        'Priya made a comment in a team meeting that came across as dismissive and undermined the room. You are addressing it quickly so the behavior does not become normal.',
      objectives:
        'Name the specific behavior, explain the impact, stay non-judgmental, and set a clear expectation for next time.',
    },
    {
      title: 'Career Conversation',
      description: 'Discuss growth, development, and possible career pivots',
      category: 'Career Development',
      difficulty: 'BEGINNER' as const,
      estimatedTime: 10,
      aiCharacterId: taylorReed.id,
      context:
        'Taylor is a strong performer who has seemed less engaged lately. They want to talk about what is next, and you need to explore ambition without making promises you cannot keep.',
      objectives:
        'Understand what motivates them, discuss realistic growth paths, and turn the conversation into a concrete development plan.',
    },
  ]

  for (const scenario of scenarios) {
    await prisma.scenario.create({ data: scenario })
  }

  console.log('Database seeded successfully!')
}

main()
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
