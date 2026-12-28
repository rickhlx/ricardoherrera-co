<!--
Outline, not for publishing. This repo may be public: keep anything confidential out of it.
"Known" lines come from the homepage and site/resume.pdf. Everything under "Need" is a question for Ricardo.
-->

# Moving an online store off Expedient and onto EKS

## Results

| Measure | Known |
| --- | --- |
| Infrastructure cost | Down 60%+ |
| AWS spend | About $5K a month, through the growth |
| Traffic | Grew 5x |
| Uptime | 99.99% |
| Cluster upgrades | 2–3 days by hand, now 60 minutes, automated |

**Check before publishing**
- Is 60% the hosting bill alone, or everything? Over what period?
- Was 99.99% a target or a measurement?
- The resume says 4 clusters in one place and 3 production clusters in another.

## The starting point

Known: production ran at Expedient. Builds ran on Jenkins.

Need: What was going wrong? Why move then? What would have happened if you hadn't?

## The decision

Known: EKS, Terraform, FluxCD, and Karpenter on spot instances.

Need: What else did you consider? What was the hardest call, and who disagreed?

## The move

Known: MongoDB moved to Atlas with a zero-downtime cutover. Jenkins was replaced by GitHub Actions.

Need: What order did things move in? How did the cutover work, and what was the way back? How long did it all take, and who else worked on it?

## What went wrong

Need: One thing that broke or surprised you, and what you changed because of it.

## What I'd do differently

Need: Your honest answer. This is the part an engineering leader will remember.
