type PersonalityShape = {
  traits: string[]
  tendencies: string[]
}

type ResponseStyleShape = {
  formality: string
  emotionalExpression: string
  listeningLevel: string
}

export interface ConversationModeCharacter {
  name: string
  role: string
  defaultEmotion: string
  personality: string
  responseStyle: string
}

export interface ConversationModeDefinition {
  id: string
  label: string
  description: string
  branchLabel: string
  coachHint: string
  contextAddendum: string
  objectiveAddendum: string
  openingLine: string
  character: ConversationModeCharacter
}

export interface ConversationModeSummary {
  id: string
  label: string
  description: string
  branchLabel: string
  coachHint: string
  openingLine: string
  character: {
    name: string
    role: string
    defaultEmotion: string
  }
}

function createCharacter(
  name: string,
  role: string,
  defaultEmotion: string,
  personality: PersonalityShape,
  responseStyle: ResponseStyleShape
): ConversationModeCharacter {
  return {
    name,
    role,
    defaultEmotion,
    personality: JSON.stringify(personality),
    responseStyle: JSON.stringify(responseStyle),
  }
}

const scenarioModes: Record<string, ConversationModeDefinition[]> = {
  'Performance Review': [
    {
      id: 'defensive-pushback',
      label: 'Defensive Pushback',
      description: 'The employee challenges the review, asks for proof, and protects their image.',
      branchLabel: 'Defensive pushback',
      coachHint: 'Lead with impact before detail. This version escalates when you over-explain too early.',
      contextAddendum:
        'The employee believes the review is harsher than deserved and is prepared to challenge your examples.',
      objectiveAddendum:
        'Hold the line on performance while acknowledging the frustration underneath and keeping the conversation grounded in facts.',
      openingLine: 'I am surprised you are framing this as a performance problem.',
      character: createCharacter(
        'Alex Johnson',
        'Employee',
        'defensive',
        {
          traits: ['defensive', 'anxious', 'detail-focused'],
          tendencies: ['deflects', 'explains', 'gets quiet'],
        },
        {
          formality: 'professional',
          emotionalExpression: 'controlled',
          listeningLevel: 'low',
        }
      ),
    },
    {
      id: 'burned-out',
      label: 'Burned Out',
      description: 'The employee is exhausted, disengaged, and close to burnout rather than open conflict.',
      branchLabel: 'Overloaded and withdrawn',
      coachHint: 'Slow the pace down and ask about workload before you jump to accountability.',
      contextAddendum:
        'The employee has been carrying too much work, is emotionally depleted, and may interpret feedback as another demand instead of support.',
      objectiveAddendum:
        'Balance accountability with support so the conversation feels like a reset, not only a critique.',
      openingLine: 'I already know I have been slipping, but I am stretched thin.',
      character: createCharacter(
        'Maya Brooks',
        'Employee',
        'tired',
        {
          traits: ['exhausted', 'self-critical', 'overextended'],
          tendencies: ['withdraws', 'nods quietly', 'opens up when asked directly'],
        },
        {
          formality: 'professional',
          emotionalExpression: 'low',
          listeningLevel: 'medium',
        }
      ),
    },
    {
      id: 'promotion-tension',
      label: 'Promotion Tension',
      description: 'The employee wants growth and feels blocked by the feedback they are hearing.',
      branchLabel: 'Ambition under pressure',
      coachHint: 'Acknowledge ambition explicitly or the conversation can feel like a ceiling being dropped on them.',
      contextAddendum:
        'The employee thinks they are ready for more responsibility and is worried this feedback will hurt their chances.',
      objectiveAddendum:
        'Tie the feedback to a believable growth path so the conversation stays motivating instead of demoralizing.',
      openingLine: 'I thought this review was going to be about promotion readiness.',
      character: createCharacter(
        'Sam Patel',
        'Employee',
        'tense',
        {
          traits: ['ambitious', 'impatient', 'self-aware'],
          tendencies: ['tests your sincerity', 'pushes for clarity', 'wants timelines'],
        },
        {
          formality: 'professional',
          emotionalExpression: 'moderate',
          listeningLevel: 'medium',
        }
      ),
    },
  ],
  Termination: [
    {
      id: 'shocked-frozen',
      label: 'Shocked and Frozen',
      description: 'The employee is stunned and goes quiet while trying to process the decision.',
      branchLabel: 'Shock and silence',
      coachHint: 'Be unambiguous. This version needs clarity more than softness.',
      contextAddendum:
        'The employee does not know the decision yet and is likely to go silent before asking practical questions.',
      objectiveAddendum:
        'State the decision clearly, keep the tone humane, and avoid language that implies negotiation.',
      openingLine: 'I was not expecting this meeting to go like this.',
      character: createCharacter(
        'Jordan Smith',
        'Employee Being Terminated',
        'shocked',
        {
          traits: ['shocked', 'emotional', 'uncertain'],
          tendencies: ['silence', 'asks questions', 'seeks clarity'],
        },
        {
          formality: 'informal',
          emotionalExpression: 'high',
          listeningLevel: 'variable',
        }
      ),
    },
    {
      id: 'angry-blindsided',
      label: 'Angry and Blindsided',
      description: 'The employee feels betrayed and pushes back hard on the fairness of the decision.',
      branchLabel: 'Blame and pushback',
      coachHint: 'Expect emotion. Hold your language steady and do not get dragged into a debate loop.',
      contextAddendum:
        'The employee believes the decision is unfair and may interpret every word as proof that the process was rigged.',
      objectiveAddendum:
        'Stay respectful, resist defensiveness, and keep the practical steps moving even if the employee is angry.',
      openingLine: 'This is ridiculous. You cannot just do this to me.',
      character: createCharacter(
        'Nadia Cole',
        'Employee Being Terminated',
        'angry',
        {
          traits: ['angry', 'suspicious', 'emotional'],
          tendencies: ['interrupts', 'argues', 'demands explanations'],
        },
        {
          formality: 'casual',
          emotionalExpression: 'high',
          listeningLevel: 'low',
        }
      ),
    },
    {
      id: 'quiet-shutdown',
      label: 'Quiet Shutdown',
      description: 'The employee is numb and barely reacts, making the silence itself part of the challenge.',
      branchLabel: 'Quiet shock',
      coachHint: 'Do not fill every silence. This branch opens when the manager speaks too much to the quiet.',
      contextAddendum:
        'The employee goes inward when stressed and may respond with very short answers instead of emotional outbursts.',
      objectiveAddendum:
        'Give the news, explain the logistics, and create enough space for questions without forcing a reaction.',
      openingLine: 'Okay.',
      character: createCharacter(
        'Omar Diaz',
        'Employee Being Terminated',
        'numb',
        {
          traits: ['numb', 'withdrawing', 'controlled'],
          tendencies: ['short replies', 'stares', 'asks one question at a time'],
        },
        {
          formality: 'professional',
          emotionalExpression: 'low',
          listeningLevel: 'high',
        }
      ),
    },
  ],
  'Conflict Mediation': [
    {
      id: 'frustrated-interrupting',
      label: 'Frustrated and Interrupting',
      description: 'The employee wants to be heard and may talk over you or the absent teammate.',
      branchLabel: 'Interruptive frustration',
      coachHint: 'Name the pattern and slow the room down before the conversation becomes a volley of interruptions.',
      contextAddendum:
        'The conflict has been simmering for weeks and this employee feels the other person keeps getting away with bad behavior.',
      objectiveAddendum:
        'Create structure, surface the real issue, and keep the conversation from turning into a replay of the fight.',
      openingLine: 'If this is about me again, I want to know why they are not in this room too.',
      character: createCharacter(
        'Casey Williams',
        'Team Member in Conflict',
        'frustrated',
        {
          traits: ['frustrated', 'opinionated', 'passionate'],
          tendencies: ['interrupts', 'pushes back', 'reframes blame'],
        },
        {
          formality: 'casual',
          emotionalExpression: 'high',
          listeningLevel: 'medium',
        }
      ),
    },
    {
      id: 'skeptical-guarded',
      label: 'Skeptical and Guarded',
      description: 'The employee is polite but does not trust the process or your intent.',
      branchLabel: 'Guarded skepticism',
      coachHint: 'Earn trust with specifics. Abstract neutrality will not move this branch.',
      contextAddendum:
        'The employee thinks management is going to ask for compromise without acknowledging the pattern that caused the conflict.',
      objectiveAddendum:
        'Build enough trust to move from accusations into shared commitments.',
      openingLine: 'I am listening, but I have heard versions of this conversation before.',
      character: createCharacter(
        'Morgan Lee',
        'Team Member in Conflict',
        'skeptical',
        {
          traits: ['skeptical', 'measured', 'protective'],
          tendencies: ['withholds trust', 'asks for specifics', 'wants fairness'],
        },
        {
          formality: 'professional',
          emotionalExpression: 'low',
          listeningLevel: 'medium',
        }
      ),
    },
    {
      id: 'solution-ready',
      label: 'Solution Ready',
      description: 'The employee wants to move forward, but still needs the conversation to feel fair.',
      branchLabel: 'Repair and solution',
      coachHint: 'This is the easiest branch to overtalk. Let them do some of the work and turn it into agreements.',
      contextAddendum:
        'The employee is tired of the conflict and wants practical ways to reset the working relationship.',
      objectiveAddendum:
        'Co-create next steps without making the employee carry all of the emotional labor.',
      openingLine: 'I just want this to stop affecting the team.',
      character: createCharacter(
        'Riley Chen',
        'Team Member in Conflict',
        'open',
        {
          traits: ['collaborative', 'anxious', 'future-focused'],
          tendencies: ['suggests fixes', 'wants alignment', 'still needs reassurance'],
        },
        {
          formality: 'professional',
          emotionalExpression: 'moderate',
          listeningLevel: 'high',
        }
      ),
    },
  ],
  Feedback: [
    {
      id: 'embarrassed-deflecting',
      label: 'Embarrassed and Deflecting',
      description: 'The employee feels exposed and tries to move away from the moment quickly.',
      branchLabel: 'Deflection and embarrassment',
      coachHint: 'Anchor the conversation in the behavior and impact, not the person.',
      contextAddendum:
        'The employee realizes the comment landed badly and is embarrassed that the whole team noticed.',
      objectiveAddendum:
        'Name the behavior directly, keep it specific, and avoid letting the conversation drift into vague reassurance.',
      openingLine: 'I already know that probably came off wrong.',
      character: createCharacter(
        'Priya Shah',
        'Employee Receiving Feedback',
        'embarrassed',
        {
          traits: ['thoughtful', 'self-critical', 'prideful'],
          tendencies: ['deflects', 'tries to explain', 'worries about reputation'],
        },
        {
          formality: 'professional',
          emotionalExpression: 'moderate',
          listeningLevel: 'medium',
        }
      ),
    },
    {
      id: 'dismissive-minimizing',
      label: 'Dismissive and Minimizing',
      description: 'The employee acts like the issue is small and tries to shrink the impact.',
      branchLabel: 'Minimizing the issue',
      coachHint: 'Do not get pulled into arguing the facts. Describe the impact and hold the boundary.',
      contextAddendum:
        'The employee thinks the behavior was minor and does not initially see why the team reacted strongly.',
      objectiveAddendum:
        'Keep the feedback concrete enough that the employee cannot hide behind generalities.',
      openingLine: 'I do not think this was that big of a deal.',
      character: createCharacter(
        'Aaron Cole',
        'Employee Receiving Feedback',
        'dismissive',
        {
          traits: ['confident', 'dismissive', 'defensive'],
          tendencies: ['minimizes impact', 'argues context', 'pushes for exceptions'],
        },
        {
          formality: 'casual',
          emotionalExpression: 'medium',
          listeningLevel: 'low',
        }
      ),
    },
    {
      id: 'open-anxious',
      label: 'Open but Anxious',
      description: 'The employee wants to hear the feedback and improve, but is visibly nervous.',
      branchLabel: 'Anxious openness',
      coachHint: 'This branch rewards clarity plus reassurance. Help them understand what success looks like next time.',
      contextAddendum:
        'The employee is worried about how the team sees them, but is willing to listen and course-correct.',
      objectiveAddendum:
        'Give a clear correction, then connect it to a specific next step so the energy stays constructive.',
      openingLine: 'I figured something was off after that meeting.',
      character: createCharacter(
        'Nina Patel',
        'Employee Receiving Feedback',
        'anxious',
        {
          traits: ['open', 'anxious', 'reflective'],
          tendencies: ['asks for specifics', 'accepts feedback', 'needs encouragement'],
        },
        {
          formality: 'professional',
          emotionalExpression: 'low',
          listeningLevel: 'high',
        }
      ),
    },
  ],
  'Career Conversation': [
    {
      id: 'reflective-growth',
      label: 'Reflective Growth',
      description: 'The employee is thoughtful and wants to talk seriously about what is next.',
      branchLabel: 'Reflective exploration',
      coachHint: 'This branch opens when you ask better questions than you answer.',
      contextAddendum:
        'The employee is thinking about where they want to grow and will respond well to concrete pathways instead of vague encouragement.',
      objectiveAddendum:
        'Surface what matters to them, connect it to realistic opportunities, and leave with a next step.',
      openingLine: 'I have been thinking a lot about my next move here.',
      character: createCharacter(
        'Taylor Reed',
        'Employee Exploring Growth',
        'reflective',
        {
          traits: ['ambitious', 'curious', 'restless'],
          tendencies: ['asks about growth', 'tests options', 'pushes for clarity'],
        },
        {
          formality: 'conversational',
          emotionalExpression: 'open',
          listeningLevel: 'high',
        }
      ),
    },
    {
      id: 'restless-change',
      label: 'Restless and Ready to Move',
      description: 'The employee feels stalled and may be close to leaving if they do not see a path forward.',
      branchLabel: 'Restless urgency',
      coachHint: 'Match the urgency without promising more than the role can deliver.',
      contextAddendum:
        'The employee wants a faster answer and may be wondering whether staying is worth it.',
      objectiveAddendum:
        'Clarify what growth can realistically look like here and avoid sounding like a retention script.',
      openingLine: 'I am not sure I can keep waiting for the same answers.',
      character: createCharacter(
        'Ben Alvarez',
        'Employee Exploring Growth',
        'impatient',
        {
          traits: ['restless', 'ambitious', 'skeptical'],
          tendencies: ['presses for timelines', 'tests sincerity', 'wants specifics'],
        },
        {
          formality: 'professional',
          emotionalExpression: 'medium',
          listeningLevel: 'medium',
        }
      ),
    },
    {
      id: 'guarded-uncertain',
      label: 'Guarded Uncertainty',
      description: 'The employee is cautious and wants the conversation to prove it is safe to be honest.',
      branchLabel: 'Guarded honesty',
      coachHint: 'Build safety first. The best move is usually to listen longer than feels comfortable.',
      contextAddendum:
        'The employee is unsure whether they can trust this discussion and may be testing how you react to honesty.',
      objectiveAddendum:
        'Create enough trust for them to talk honestly about what they want without feeling judged.',
      openingLine: 'I am open to talking, but I want to be careful here.',
      character: createCharacter(
        'Zoe Martin',
        'Employee Exploring Growth',
        'cautious',
        {
          traits: ['guarded', 'self-aware', 'careful'],
          tendencies: ['speaks slowly', 'tests trust', 'needs reassurance'],
        },
        {
          formality: 'professional',
          emotionalExpression: 'low',
          listeningLevel: 'high',
        }
      ),
    },
  ],
}

function buildDefaultModes(): ConversationModeDefinition[] {
  const performanceModes = scenarioModes['Performance Review']
  return performanceModes.map((mode) => ({
    ...mode,
    id: `default-${mode.id}`,
    label: `${mode.label} (Default)`,
  }))
}

export function getConversationModesForScenario(scenarioTitle: string): ConversationModeDefinition[] {
  return scenarioModes[scenarioTitle] || buildDefaultModes()
}

export function getConversationMode(scenarioTitle: string, modeId?: string): ConversationModeDefinition {
  const modes = getConversationModesForScenario(scenarioTitle)
  return modes.find((mode) => mode.id === modeId) || modes[0]
}

export function summarizeConversationMode(mode: ConversationModeDefinition): ConversationModeSummary {
  return {
    id: mode.id,
    label: mode.label,
    description: mode.description,
    branchLabel: mode.branchLabel,
    coachHint: mode.coachHint,
    openingLine: mode.openingLine,
    character: {
      name: mode.character.name,
      role: mode.character.role,
      defaultEmotion: mode.character.defaultEmotion,
    },
  }
}
