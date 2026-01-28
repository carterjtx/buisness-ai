import { AssessmentAnswers, BusinessPlan, Task, Competitor, Resource } from '@/types';
import { v4 as uuidv4 } from 'uuid';
import { addDays, format } from 'date-fns';

// Business idea templates based on common combinations
const businessTemplates = [
  {
    keywords: ['writing', 'creative', 'content'],
    ideas: [
      { name: 'Freelance Content Agency', type: 'service' },
      { name: 'Online Writing Course Business', type: 'education' },
      { name: 'Niche Blog Network', type: 'media' },
    ]
  },
  {
    keywords: ['technology', 'coding', 'programming', 'software'],
    ideas: [
      { name: 'SaaS Micro-Product', type: 'software' },
      { name: 'Tech Consulting Agency', type: 'service' },
      { name: 'No-Code Solution Provider', type: 'service' },
    ]
  },
  {
    keywords: ['design', 'art', 'creative', 'visual'],
    ideas: [
      { name: 'Design Studio', type: 'service' },
      { name: 'Print-on-Demand Store', type: 'ecommerce' },
      { name: 'UI/UX Consulting', type: 'service' },
    ]
  },
  {
    keywords: ['fitness', 'health', 'wellness', 'nutrition'],
    ideas: [
      { name: 'Online Fitness Coaching', type: 'service' },
      { name: 'Wellness App', type: 'software' },
      { name: 'Health Food Delivery', type: 'ecommerce' },
    ]
  },
  {
    keywords: ['teaching', 'education', 'training', 'mentoring'],
    ideas: [
      { name: 'Online Course Platform', type: 'education' },
      { name: 'Tutoring Marketplace', type: 'service' },
      { name: 'Corporate Training Business', type: 'service' },
    ]
  },
  {
    keywords: ['marketing', 'social media', 'advertising'],
    ideas: [
      { name: 'Social Media Marketing Agency', type: 'service' },
      { name: 'Influencer Management', type: 'service' },
      { name: 'Digital Ad Agency', type: 'service' },
    ]
  },
  {
    keywords: ['cooking', 'food', 'culinary', 'baking'],
    ideas: [
      { name: 'Meal Prep Service', type: 'service' },
      { name: 'Food Blog & Recipe Platform', type: 'media' },
      { name: 'Specialty Food E-commerce', type: 'ecommerce' },
    ]
  },
  {
    keywords: ['photography', 'video', 'film', 'media'],
    ideas: [
      { name: 'Photography Studio', type: 'service' },
      { name: 'Video Production Agency', type: 'service' },
      { name: 'Stock Media Platform', type: 'media' },
    ]
  },
];

function matchBusinessIdea(answers: AssessmentAnswers): { name: string; type: string } {
  const allInterests = [...answers.hobbies, ...answers.skills].map(s => s.toLowerCase());

  for (const template of businessTemplates) {
    const matches = template.keywords.filter(kw =>
      allInterests.some(interest => interest.includes(kw) || kw.includes(interest))
    );
    if (matches.length > 0) {
      // Pick idea based on budget and risk tolerance
      const budgetIndex = answers.budgetRange === 'under-1k' ? 0 :
                         answers.budgetRange === '1k-5k' ? 1 : 2;
      return template.ideas[Math.min(budgetIndex, template.ideas.length - 1)];
    }
  }

  // Default business based on work style
  if (answers.workStyle.includes('customer-facing')) {
    return { name: 'Consulting Business', type: 'service' };
  }
  return { name: 'Digital Product Business', type: 'software' };
}

function generateResources(taskType: string): Resource[] {
  const resourceMap: { [key: string]: Resource[] } = {
    legal: [
      { title: 'How to Register Your Business', url: 'https://www.sba.gov/business-guide/launch-your-business/register-your-business', type: 'article' },
      { title: 'Business Structure Guide', url: 'https://www.youtube.com/watch?v=business-structure', type: 'video' },
      { title: 'LLC vs Corporation Template', url: 'https://www.score.org/resource/business-structure-worksheet', type: 'template' },
    ],
    branding: [
      { title: 'Brand Identity Guide', url: 'https://blog.hubspot.com/marketing/branding', type: 'article' },
      { title: 'Logo Design Tips', url: 'https://www.youtube.com/watch?v=logo-design', type: 'video' },
      { title: 'Canva - Free Design Tool', url: 'https://www.canva.com', type: 'tool' },
    ],
    marketing: [
      { title: 'Digital Marketing Strategy', url: 'https://neilpatel.com/blog/digital-marketing/', type: 'article' },
      { title: 'Social Media Marketing Course', url: 'https://www.youtube.com/watch?v=social-marketing', type: 'video' },
      { title: 'Marketing Plan Template', url: 'https://www.hubspot.com/marketing-plan-template', type: 'template' },
    ],
    finance: [
      { title: 'Startup Financial Planning', url: 'https://www.investopedia.com/articles/personal-finance/', type: 'article' },
      { title: 'Bookkeeping Basics', url: 'https://www.youtube.com/watch?v=bookkeeping', type: 'video' },
      { title: 'Wave - Free Accounting', url: 'https://www.waveapps.com', type: 'tool' },
    ],
    product: [
      { title: 'Product Development Guide', url: 'https://www.productplan.com/learn/product-development/', type: 'article' },
      { title: 'MVP Development', url: 'https://www.youtube.com/watch?v=mvp-guide', type: 'video' },
      { title: 'Product Roadmap Template', url: 'https://www.aha.io/roadmapping/guide/product-roadmap', type: 'template' },
    ],
    sales: [
      { title: 'Sales Strategy for Startups', url: 'https://blog.hubspot.com/sales/sales-strategy', type: 'article' },
      { title: 'Closing Techniques', url: 'https://www.youtube.com/watch?v=sales-closing', type: 'video' },
      { title: 'Sales Script Template', url: 'https://www.close.com/sales-scripts', type: 'template' },
    ],
    website: [
      { title: 'Website Building Guide', url: 'https://www.wix.com/blog/how-to-create-a-website', type: 'article' },
      { title: 'WordPress Tutorial', url: 'https://www.youtube.com/watch?v=wordpress-guide', type: 'video' },
      { title: 'Carrd - Simple Websites', url: 'https://carrd.co', type: 'tool' },
    ],
  };

  return resourceMap[taskType] || resourceMap.marketing;
}

function generate90DayRoadmap(businessType: string, startDate: Date): Task[] {
  const taskTemplates = [
    // Week 1-2: Foundation
    { week: 1, title: 'Define your unique value proposition', description: 'Clearly articulate what makes your business different and why customers should choose you.', type: 'branding' },
    { week: 1, title: 'Research your target market', description: 'Identify your ideal customer profile, their pain points, and where they spend time online.', type: 'marketing' },
    { week: 2, title: 'Choose your business structure', description: 'Decide between sole proprietorship, LLC, or corporation based on your needs.', type: 'legal' },
    { week: 2, title: 'Register your business name', description: 'Check availability and register your business name with appropriate authorities.', type: 'legal' },

    // Week 3-4: Branding & Online Presence
    { week: 3, title: 'Create your brand identity', description: 'Design your logo, choose brand colors, and establish visual guidelines.', type: 'branding' },
    { week: 3, title: 'Set up business bank account', description: 'Open a dedicated business bank account to keep finances separate.', type: 'finance' },
    { week: 4, title: 'Build your website', description: 'Create a professional website with clear messaging and call-to-action.', type: 'website' },
    { week: 4, title: 'Set up social media profiles', description: 'Create consistent profiles on platforms where your target audience is active.', type: 'marketing' },

    // Week 5-6: Product/Service Development
    { week: 5, title: 'Develop your MVP or service package', description: 'Create the minimum viable version of your product or define your service offerings.', type: 'product' },
    { week: 5, title: 'Set pricing strategy', description: 'Research competitors and set prices that reflect your value and market position.', type: 'finance' },
    { week: 6, title: 'Create sales materials', description: 'Develop proposals, pitch decks, or product descriptions for selling.', type: 'sales' },
    { week: 6, title: 'Set up payment processing', description: 'Configure Stripe, PayPal, or other payment methods for your business.', type: 'finance' },

    // Week 7-8: Marketing Foundation
    { week: 7, title: 'Create content calendar', description: 'Plan your content strategy for the next 3 months across all channels.', type: 'marketing' },
    { week: 7, title: 'Write your brand story', description: 'Craft a compelling narrative about why you started and what you stand for.', type: 'branding' },
    { week: 8, title: 'Build email list', description: 'Set up email marketing and create a lead magnet to capture subscribers.', type: 'marketing' },
    { week: 8, title: 'Create testimonial strategy', description: 'Plan how to collect and showcase customer testimonials and reviews.', type: 'marketing' },

    // Week 9-10: Launch Preparation
    { week: 9, title: 'Beta test with early users', description: 'Get feedback from a small group before your public launch.', type: 'product' },
    { week: 9, title: 'Refine based on feedback', description: 'Make improvements based on beta tester insights.', type: 'product' },
    { week: 10, title: 'Prepare launch announcement', description: 'Write press release, social posts, and email for launch day.', type: 'marketing' },
    { week: 10, title: 'Set up analytics', description: 'Install tracking to measure website traffic, conversions, and sales.', type: 'website' },

    // Week 11-12: Launch & First Sales
    { week: 11, title: 'Official launch', description: 'Execute your launch plan and announce to your audience.', type: 'marketing' },
    { week: 11, title: 'Reach out to first customers', description: 'Personally contact potential customers in your network.', type: 'sales' },
    { week: 12, title: 'Follow up on leads', description: 'Create a follow-up system to nurture interested prospects.', type: 'sales' },
    { week: 12, title: 'Collect first testimonials', description: 'Ask early customers for reviews and success stories.', type: 'marketing' },

    // Week 13: Review & Scale
    { week: 13, title: 'Review first 90 days', description: 'Analyze what worked, what didn\'t, and plan for the next quarter.', type: 'finance' },
    { week: 13, title: 'Plan scaling strategy', description: 'Identify opportunities to grow based on initial results.', type: 'product' },
  ];

  return taskTemplates.map((template, index) => ({
    id: uuidv4(),
    week: template.week,
    title: template.title,
    description: template.description,
    completed: false,
    dueDate: format(addDays(startDate, (template.week - 1) * 7), 'yyyy-MM-dd'),
    resources: generateResources(template.type),
  }));
}

function generateCompetitors(businessName: string, businessType: string): Competitor[] {
  const competitorTemplates: { [key: string]: Competitor[] } = {
    service: [
      {
        name: 'Established Agency Co',
        description: 'A well-known agency with 10+ years in the market',
        website: 'https://example-agency.com',
        strengths: ['Brand recognition', 'Large team', 'Enterprise clients'],
        weaknesses: ['Higher prices', 'Less personal attention', 'Slower turnaround'],
      },
      {
        name: 'Boutique Services Ltd',
        description: 'Small boutique firm focusing on personalized service',
        strengths: ['Personal attention', 'Flexible pricing', 'Quick response'],
        weaknesses: ['Limited capacity', 'Smaller portfolio', 'Less resources'],
      },
      {
        name: 'Freelancer Network',
        description: 'Platform connecting clients with individual freelancers',
        website: 'https://example-freelance.com',
        strengths: ['Low prices', 'Wide variety', 'Quick hiring'],
        weaknesses: ['Inconsistent quality', 'No accountability', 'Communication issues'],
      },
    ],
    software: [
      {
        name: 'Enterprise Solution Inc',
        description: 'Large software company with comprehensive suite',
        website: 'https://enterprise-solution.com',
        strengths: ['Feature-rich', 'Integrations', 'Support team'],
        weaknesses: ['Complex setup', 'Expensive', 'Steep learning curve'],
      },
      {
        name: 'Startup Disruptor',
        description: 'Fast-growing startup with modern approach',
        strengths: ['Modern UI', 'Fast iteration', 'Community-driven'],
        weaknesses: ['New to market', 'Limited features', 'Uncertain future'],
      },
      {
        name: 'Open Source Alternative',
        description: 'Community-maintained open source solution',
        website: 'https://github.com/opensource-alt',
        strengths: ['Free', 'Customizable', 'Active community'],
        weaknesses: ['No support', 'Technical setup', 'Inconsistent updates'],
      },
    ],
    ecommerce: [
      {
        name: 'Amazon/Major Marketplace',
        description: 'Dominant e-commerce marketplace',
        strengths: ['Massive reach', 'Trust', 'Logistics'],
        weaknesses: ['High fees', 'No brand control', 'Price competition'],
      },
      {
        name: 'Specialty Retailer',
        description: 'Focused retailer in your niche',
        website: 'https://specialty-store.com',
        strengths: ['Niche expertise', 'Loyal customers', 'Curated selection'],
        weaknesses: ['Limited reach', 'Higher prices', 'Inventory costs'],
      },
      {
        name: 'Direct-to-Consumer Brand',
        description: 'Modern DTC brand with strong social presence',
        strengths: ['Brand story', 'Social following', 'Premium positioning'],
        weaknesses: ['Marketing costs', 'Limited SKUs', 'Fulfillment challenges'],
      },
    ],
    education: [
      {
        name: 'Udemy/Major Platform',
        description: 'Large online learning marketplace',
        strengths: ['Huge audience', 'Marketing power', 'Trust'],
        weaknesses: ['Revenue share', 'No student data', 'Price pressure'],
      },
      {
        name: 'Niche Expert Creator',
        description: 'Individual expert with dedicated following',
        strengths: ['Personal brand', 'Community', 'Premium pricing'],
        weaknesses: ['Limited content', 'One perspective', 'Scaling issues'],
      },
      {
        name: 'Traditional Institution',
        description: 'Established school or university program',
        strengths: ['Credibility', 'Certification', 'Network'],
        weaknesses: ['High cost', 'Rigid schedule', 'Outdated content'],
      },
    ],
    media: [
      {
        name: 'Major Publisher',
        description: 'Established media company in your space',
        strengths: ['Authority', 'Distribution', 'Ad revenue'],
        weaknesses: ['Slow to adapt', 'Generic content', 'Corporate feel'],
      },
      {
        name: 'Popular Blogger/Creator',
        description: 'Individual creator with large following',
        strengths: ['Authentic voice', 'Engaged audience', 'SEO strength'],
        weaknesses: ['One voice', 'Inconsistent posting', 'Limited monetization'],
      },
      {
        name: 'Aggregator Site',
        description: 'Content aggregation platform',
        strengths: ['Wide coverage', 'User-generated', 'Active community'],
        weaknesses: ['Quality varies', 'No ownership', 'Algorithm changes'],
      },
    ],
  };

  return competitorTemplates[businessType] || competitorTemplates.service;
}

export function generateBusinessPlan(
  userId: string,
  assessmentId: string,
  answers: AssessmentAnswers
): BusinessPlan {
  const businessIdea = matchBusinessIdea(answers);
  const startDate = new Date();

  // Calculate startup costs based on budget
  const budgetMultiplier = answers.budgetRange === 'under-1k' ? 0.5 :
                          answers.budgetRange === '1k-5k' ? 1 :
                          answers.budgetRange === '5k-10k' ? 1.5 : 2;

  const baseCosts = [
    { category: 'Legal & Registration', estimatedAmount: Math.round(200 * budgetMultiplier) },
    { category: 'Branding & Design', estimatedAmount: Math.round(300 * budgetMultiplier) },
    { category: 'Website & Hosting', estimatedAmount: Math.round(150 * budgetMultiplier) },
    { category: 'Marketing & Advertising', estimatedAmount: Math.round(500 * budgetMultiplier) },
    { category: 'Tools & Software', estimatedAmount: Math.round(200 * budgetMultiplier) },
    { category: 'Miscellaneous', estimatedAmount: Math.round(150 * budgetMultiplier) },
  ];

  const totalCost = baseCosts.reduce((sum, cost) => sum + cost.estimatedAmount, 0);

  const plan: BusinessPlan = {
    id: uuidv4(),
    userId,
    assessmentId,
    businessName: businessIdea.name,
    businessIdea: `Launch a ${businessIdea.name.toLowerCase()} leveraging your skills in ${answers.skills.slice(0, 2).join(' and ')}.`,
    whyItFits: `Based on your passion for ${answers.hobbies[0] || 'your interests'} and expertise in ${answers.skills[0] || 'your field'}, combined with your ${answers.riskTolerance} risk tolerance and ${answers.weeklyHours} hours weekly availability, this business model aligns well with your profile. Your preference for ${answers.workStyle.join(', ')} work makes this an ideal fit.`,
    executiveSummary: `${businessIdea.name} is a ${businessIdea.type}-based business designed for entrepreneurs with limited time who want to leverage their existing skills. With a ${answers.budgetRange.replace('-', ' to $').replace('under-', 'under $').replace('over-', 'over $')} budget, this business can be launched within 90 days and scaled based on demand. The focus will be on building a sustainable income stream that grows with your availability.`,
    targetMarket: `Your ideal customers are professionals and small businesses seeking ${businessIdea.type === 'service' ? 'expert assistance' : 'quality solutions'} in your area of expertise. Focus on clients who value quality over the lowest price and appreciate personalized attention. Initial target: 10-20 customers in the first 90 days.`,
    revenueModel: businessIdea.type === 'service' ? [
      'Hourly consulting rates ($50-150/hour depending on expertise)',
      'Project-based pricing for defined deliverables',
      'Retainer packages for ongoing support',
      'Premium tier offerings for high-touch clients',
    ] : businessIdea.type === 'software' ? [
      'Monthly subscription tiers ($9-99/month)',
      'Annual plans with discount (2 months free)',
      'One-time purchase option for lifetime access',
      'Premium support add-on',
    ] : [
      'Direct sales with healthy margins (40-60%)',
      'Subscription boxes for recurring revenue',
      'Wholesale partnerships',
      'Affiliate marketing commission',
    ],
    startupCosts: baseCosts,
    totalEstimatedCost: totalCost,
    tasks: generate90DayRoadmap(businessIdea.type, startDate),
    challenges: [
      {
        challenge: 'Finding your first customers',
        solution: 'Start with your existing network. Reach out to friends, family, and professional contacts who might need your services or know someone who does. Offer a founding customer discount.',
      },
      {
        challenge: 'Balancing business with other commitments',
        solution: `With ${answers.weeklyHours} hours per week, create a fixed schedule and protect that time. Use time-blocking and batch similar tasks together for efficiency.`,
      },
      {
        challenge: 'Standing out from competition',
        solution: 'Focus on your unique combination of skills and perspective. Specialize in a specific niche rather than trying to serve everyone. Build genuine relationships with clients.',
      },
      {
        challenge: 'Pricing your offerings correctly',
        solution: 'Start with market research, then price based on value delivered, not time spent. It\'s easier to lower prices than raise them, so don\'t undervalue yourself.',
      },
      {
        challenge: 'Maintaining motivation during slow periods',
        solution: 'Set small, achievable weekly goals. Celebrate wins, even small ones. Connect with other entrepreneurs for support and accountability.',
      },
    ],
    competitors: generateCompetitors(businessIdea.name, businessIdea.type),
    isActive: true,
    createdAt: new Date().toISOString(),
  };

  return plan;
}

export function generateChatResponse(
  question: string,
  businessPlan: BusinessPlan | null
): string {
  const lowercaseQuestion = question.toLowerCase();

  // LLC related questions
  if (lowercaseQuestion.includes('llc') || lowercaseQuestion.includes('register') || lowercaseQuestion.includes('business structure')) {
    return `Great question about business registration! Here's what you need to know:

**Registering an LLC:**
1. **Choose your state** - You can register in any state, but your home state is usually simplest
2. **Pick a unique name** - Check availability on your state's Secretary of State website
3. **File Articles of Organization** - Typically $50-500 depending on state
4. **Get an EIN** - Free from IRS.gov, takes 5 minutes online
5. **Create an Operating Agreement** - Not always required but highly recommended

**Popular options:**
- **DIY**: File directly with your state ($50-500)
- **LegalZoom/ZenBusiness**: $0-150 + state fees
- **Lawyer**: $500-1500 for full setup

For ${businessPlan?.businessName || 'your business'}, I'd recommend starting as a single-member LLC for liability protection with minimal complexity. Would you like more details on any of these steps?`;
  }

  // Social media questions
  if (lowercaseQuestion.includes('social media') || lowercaseQuestion.includes('instagram') || lowercaseQuestion.includes('marketing')) {
    return `For ${businessPlan?.businessName || 'your business'}, here's my social media recommendation:

**Priority Platforms:**
1. **LinkedIn** - Best for B2B and professional services
2. **Instagram** - Great for visual businesses and younger audiences
3. **Twitter/X** - Good for thought leadership and networking

**Quick Start Strategy:**
- Pick 1-2 platforms maximum to start
- Post 3-5 times per week consistently
- Engage with others in your niche daily
- Share valuable content, not just promotions (80/20 rule)

**Content Ideas:**
- Behind-the-scenes of your work
- Tips and educational content
- Client success stories (with permission)
- Your entrepreneurial journey

Start where your target customers already spend time. Quality and consistency beat quantity every time!`;
  }

  // Pricing questions
  if (lowercaseQuestion.includes('price') || lowercaseQuestion.includes('pricing') || lowercaseQuestion.includes('charge') || lowercaseQuestion.includes('rate')) {
    return `Pricing is crucial! Here's a framework for ${businessPlan?.businessName || 'your business'}:

**Pricing Methods:**
1. **Cost-Plus**: Your costs + desired profit margin
2. **Market-Based**: Match or position against competitors
3. **Value-Based**: Price based on value delivered to client

**My Recommendation:**
- Research 5-10 competitors' pricing
- Calculate your minimum viable rate (covers costs + basic income)
- Start 10-20% below established competitors while building reputation
- Raise prices as you gain testimonials and experience

**Pricing Psychology:**
- Odd numbers ($97 vs $100) can increase conversions
- Offer 3 tiers to make middle option attractive
- Annual discounts encourage commitment

${businessPlan?.revenueModel ? `Based on your plan, consider: ${businessPlan.revenueModel[0]}` : ''}

What specific service or product are you trying to price?`;
  }

  // Funding questions
  if (lowercaseQuestion.includes('fund') || lowercaseQuestion.includes('money') || lowercaseQuestion.includes('invest') || lowercaseQuestion.includes('capital')) {
    return `Here are funding options for ${businessPlan?.businessName || 'your business'}:

**Bootstrapping (Recommended for starting):**
- Use personal savings
- Start small and reinvest profits
- Keep your day job initially

**Low-Cost Funding:**
- Personal/family loans
- Credit cards (use carefully!)
- Microloans from Kiva, Grameen

**Growth Funding:**
- SBA loans (7(a), microloans)
- Local grants for small businesses
- Angel investors (typically $25K-500K)
- Crowdfunding (Kickstarter, Indiegogo)

${businessPlan?.totalEstimatedCost ? `Your estimated startup cost is $${businessPlan.totalEstimatedCost}. This is achievable through bootstrapping for most people.` : ''}

**My Advice:** Start as lean as possible. Validate your idea before seeking outside funding. Most successful small businesses are bootstrapped!`;
  }

  // Customer finding
  if (lowercaseQuestion.includes('customer') || lowercaseQuestion.includes('client') || lowercaseQuestion.includes('find') || lowercaseQuestion.includes('first sale')) {
    return `Finding your first customers is the most important step! Here's your playbook:

**Week 1-2: Warm Network**
- Make a list of 50 people you know
- Send personal messages (not mass emails)
- Ask for referrals, not sales

**Week 3-4: Expand Reach**
- Join relevant Facebook/LinkedIn groups
- Answer questions on Reddit, Quora
- Comment meaningfully on industry content

**Week 5+: Content & Outreach**
- Create valuable free content
- Guest post on relevant blogs
- Cold outreach with personalized messages

**First Customer Strategy:**
- Offer a "founding customer" discount (20-30% off)
- Ask for detailed feedback in exchange
- Request testimonial after delivery

For ${businessPlan?.businessName || 'your business'}, your target market is: ${businessPlan?.targetMarket || 'people who need your specific solution'}.

What's stopping you from reaching out to 10 people this week?`;
  }

  // Default helpful response
  return `That's a great question! While I don't have a specific answer prepared for that, here are some general tips for ${businessPlan?.businessName || 'your business journey'}:

**Helpful Resources:**
- **SCORE.org** - Free mentoring from experienced entrepreneurs
- **SBA.gov** - Official small business resources
- **r/Entrepreneur** - Active community for questions
- **YouTube** - Search for specific how-to guides

**Key Principles:**
1. Start before you're ready
2. Talk to potential customers early and often
3. Iterate based on feedback
4. Focus on solving one problem well

Could you rephrase your question or ask about something specific like:
- Business registration & legal
- Marketing & social media
- Pricing & revenue
- Finding customers
- Funding options

I'm here to help you succeed!`;
}
