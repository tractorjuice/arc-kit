# Ministry of Justice: Out-of-Hours Support and Code Freezes

<!-- markdownlint-disable MD024 MD026 MD036 -->

The MoJ's standards "Supporting services out of hours" and "Avoid code freezes", copied whole: whether a service needs support out of hours, whether a team can give it sustainably, the core criteria for an on-call rota, and the six conditions under which a code freeze may be appropriate.

- **Source**: MoJ technical guidance, built from <https://github.com/ministryofjustice/technical-guidance> at commit `14442f39d` (full SHA `14442f39dce4f66e4942559efdc52ad11dcc5f23`, 2026-10-30).
- **Built by**: `scripts/uk-moj/build-references.py`. Do not edit by hand; rebuild instead.
- **Licence**: MIT, Crown Copyright (Ministry of Justice). The notice is at the end of this file.
- **Not an MoJ document**: ArcKit's community Ministry of Justice overlay copies this text; the Ministry of Justice did not make, check or endorse the overlay.
- **Identifiers**: the item numbers (`MOJ-OOH-01` to `MOJ-OOH-10` for the rota criteria, `MOJ-FRZ-01` to `MOJ-FRZ-06` for the code freeze conditions) are ArcKit's, in page order. The MoJ does not number them.

## Index

| ID | Item | Page |
|---|---|---|
| MOJ-OOH-01 | no one person is on call 50% of the time or more (one week in every two), and ideally no more than 30% of the time (around one week in every three). This, along with the next criteria, mean that you will need at least six people, and ideally eight, to run a rota sustainably. | Supporting services out of hours |
| MOJ-OOH-02 | at least two people are on call at any one time, and know which of them will be contacted first (primary on-call) and second (secondary on-call). | Supporting services out of hours |
| MOJ-OOH-03 | if your service regularly has problems out of hours, or problems typically take multiple hours to resolve, you will need to take that into account when designing your rota. These sorts of situations will require more people, shorter shifts, or more layers of support. Remember that improving service robustness is a great way of simplifying and reducing the costs of providing out-of-hours support. | Supporting services out of hours |
| MOJ-OOH-04 | if your service regularly has problems out of hours, your incident retrospectives should be ensuring that appropriate learning and investment is happening to improve how often the service has problems. | Supporting services out of hours |
| MOJ-OOH-05 | the rota repeats regularly, so people know when they are on call over the coming weeks and months, and can plan accordingly. Ideally, the on-call rota should be planned at least three months ahead. While this might seem ambitious, you really want to give your support people as much time as possible to plan for potential anti-social hours of availability. | Supporting services out of hours |
| MOJ-OOH-06 | people on call are appropriately paid for being available on call and for responding to incidents. | Supporting services out of hours |
| MOJ-OOH-07 | people on call know when they are expected to be available when on call, whether it's 24/7, 7am-10pm, or some other, agreed hours. | Supporting services out of hours |
| MOJ-OOH-08 | people on call can trade shifts with one another when they need to. | Supporting services out of hours |
| MOJ-OOH-09 | people on call for the first time are on call with someone who is confident in supporting the systems, and has been on call for them for some time, and ideally someone they know well. Another way to make going on call less intimidating is to have an in-hours support rota that everyone must have served on before they go on call. | Supporting services out of hours |
| MOJ-OOH-10 | people on call understand the circumstances under which they will be paged. This should be a documented list of alerts with agreed steps to resolve. | Supporting services out of hours |
| MOJ-FRZ-01 | The code freeze only applies to one system, or a small, closely related cluster of systems, all maintained by a group working on one problem. | Avoid code freezes |
| MOJ-FRZ-02 | The code freeze is time-limited to a very short window of at most a few days, preferably outside working hours. | Avoid code freezes |
| MOJ-FRZ-03 | No other work is planned on the system under code freeze during the specified window. | Avoid code freezes |
| MOJ-FRZ-04 | Confidence in the team's ability to change the system predictably and regularly is low, and the effort to raise this confidence is significantly higher than the risk of the code freeze, or the work the code freeze permits would enable such changes. | Avoid code freezes |
| MOJ-FRZ-05 | Work is planned, after the code freeze, to remove or reduce the need for future code freezes. | Avoid code freezes |
| MOJ-FRZ-06 | The process to request exceptions to the code freeze is well documented and understood by all those who may be impacted by it (including teams whose systems interact with the system under code freeze). | Avoid code freezes |

## Supporting services out of hours

- **Page**: <https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/standards/out-of-hours>
- **Source file**: <https://github.com/ministryofjustice/technical-guidance/blob/main/source/documentation/standards/out-of-hours.html.md.erb>
- **Last reviewed**: 2024-11-28
- **Review every**: 3 months
- **Owner channel**: #operations-engineering-alerts

Many of our services are used outside normal office hours (9am-6pm, Monday-Friday). To make sure people are able to keep using them with confidence, even when problems arise, it's sometimes necessary to have people on call out of hours to help with these problems.

Some services don't need out of hours support. This might be because their users don't rely on it for critical parts of their job, because the users themselves don't need it outside normal office hours, or because the service is robust enough to recover from some problems automatically.

There are also cases where services may need out of hours support, but we're not currently able to provide it without risking the health and well-being of our staff, usually because we don't have enough staff who are able to support it. In these cases, we should either engage a wider group of staff to support a set of services, or seek the help of suppliers to provide sustainable support.

### Determining if your service needs support out of hours

Not all services need out of hours support. When considering the need for out of hours support for your service, you need to understand what issues might arise if the service were to go down when no-one is around to fix it, and how likely it is that the service might go down.

The kinds of issues that might suggest out of hours support is necessary include things like:

- danger to someone's life
- the MOJ's ability to provide critical, time-sensitive justice services
- impact to staff's and suppliers' ability to carry out their job safely and to the best of their ability
- impairing citizens', suppliers', and partners' ability to interact with MOJ services in a way that meets their needs

These and similar issues should be considered alongside your service's robustness.

For example, if your service can recover from most classes of issue itself, and downtime affects only a small group of people whose task is not time-sensitive, out of hours support may not be necessary.

If, however, a problem with your service (whether outages, security breaches, or something else) out of hours presents a genuine risk to someone's life, it may be appropriate to provide out of hours support around the clock, depending on the robustness of the system.

### Assessing your team's ability to provide out of hours support

To run a sustainable out of hours rota, you must first ensure that either:

You have enough staff (including contractors) to support the service out of hours sustainably (realistically this means at least six people, ideally eight), and have the ability to pay them for their time supporting the service

Or:

You have budget to pay a third party to provide your support sustainably, and have the ability to train them sufficiently before they are expected to start supporting it.

If you are unable to do either of these, you cannot support your service out of hours without risking people's health and well-being. If that is the case, you should escalate this risk and not try to provide out-of-hours support until you are in a position to do one or the other of those.

It may be appropriate for a few related teams (for example, in a single service area) to share a common rota. This can allow teams that would otherwise be unable to run a rota sustainably to do so with some of their colleagues. To do this, though, you must ensure that everyone on the rota is sufficiently trained to support all of the services their rota is responsible for.

### Managing a sustainable out of hours rota

Being on call can be stressful, and can impact people's mental health and personal lives if not managed well. If that happens, people will withdraw from the rota, leaving the service unsupported.

To avoid that, a few core criteria must be met:

- no one person is on call 50% of the time or more (one week in every two), and ideally no more than 30% of the time (around one week in every three). This, along with the next criteria, mean that you will need at least six people, and ideally eight, to run a rota sustainably.
- at least two people are on call at any one time, and know which of them will be contacted first (primary on-call) and second (secondary on-call).
- if your service regularly has problems out of hours, or problems typically take multiple hours to resolve, you will need to take that into account when designing your rota. These sorts of situations will require more people, shorter shifts, or more layers of support. Remember that improving service robustness is a great way of simplifying and reducing the costs of providing out-of-hours support.
- if your service regularly has problems out of hours, your incident retrospectives should be ensuring that appropriate learning and investment is happening to improve how often the service has problems.
- the rota repeats regularly, so people know when they are on call over the coming weeks and months, and can plan accordingly. Ideally, the on-call rota should be planned at least three months ahead. While this might seem ambitious, you really want to give your support people as much time as possible to plan for potential anti-social hours of availability.
- people on call are appropriately paid for being available on call and for responding to incidents.
- people on call know when they are expected to be available when on call, whether it's 24/7, 7am-10pm, or some other, agreed hours.
- people on call can trade shifts with one another when they need to.
- people on call for the first time are on call with someone who is confident in supporting the systems, and has been on call for them for some time, and ideally someone they know well. Another way to make going on call less intimidating is to have an in-hours support rota that everyone must have served on before they go on call.
- people on call understand the circumstances under which they will be paged. This should be a documented list of alerts with agreed steps to resolve.

#### Contacting people on call about an issue

To allow people to manage how they are contacted when on call, the MOJ uses [PagerDuty](https://www.pagerduty.com). PagerDuty (and systems like it) allows people on call to specify how they prefer to be contacted (in-app notifications, phone calls, text messages) and when, relative to an incident being raised.

It also ensures that the people on call are paged according to pre-defined escalation policies (primary first, then secondary, then repeat). To get access to PagerDuty or a similar tool contact the operations-engineering team on their slack channel #ask-operations-engineering.

People on call should **never** be contacted directly to report issues, especially not through their personal phone number. Contacting individuals directly creates a dependency on them, making them implicitly on call 100% of the time.

This is not good for individuals' mental health, and can result in them withdrawing entirely from support or even leaving the organisation, meaning we entirely lose their knowledge and skill at supporting the system, rather than allowing others to learn from it and them to work at a sustainable level.

This also applies to email and chat (eg Slack or Skype) messages. Do not assume that someone will respond when you message them, as they may not have notifications turned on for that service. Further, you should not share others' personal contact details without their permission to allow people to get in touch with them out of hours.

## Avoid code freezes

- **Page**: <https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/standards/code-freezes>
- **Source file**: <https://github.com/ministryofjustice/technical-guidance/blob/main/source/documentation/standards/code-freezes.html.md.erb>
- **Last reviewed**: 2024-10-24
- **Review every**: 6 months
- **Owner channel**: #hosting

Teams building systems for the MOJ should avoid code freezes whenever
possible as they generally increase the risks to your service and those
services around it.

While code freezes are intended to reduce uncertainty and change when
making changes to a system, they are typically a symptom of low trust
in existing change processes around a given system, or of a previous
traumatic event in the system's past.

In most cases, it is better to make the system safer to change through
[smaller, more regular changes](https://www.gov.uk/service-manual/technology/deploying-software-regularly)
because [regular releases reduce risk](https://gds.blog.gov.uk/2012/11/02/regular-releases-reduce-risk/).

### Code freezes introduce many risks

There are various types of risk that code freezes introduce, both to
the team's ability to resolve incidents and to the risk and impact
profile of changes before, during, and after the code freeze.

#### Exceptional processes create uncertainty, and risk extending incidents

In a team's day-to-day work, they will use a standard process for
releasing changes to their systems. If they make changes regularly ([as
they should](https://www.gov.uk/service-manual/technology/deploying-software-regularly)),
they will be practiced experts in their normal processes. These
processes will likely be well documented, well tested, automated, and
easily reverted.

Even during a code freeze, however, incidents can happen that are out of
everyone's control, and that cannot be resolved without making changes.

Code freezes can introduce a new process with which the team may not be
familiar. Using an unfamiliar process, even a well-documented one, is
likely to result in the team making mistakes. If this process needs to
be enacted during an incident—an already high-pressure situation, often
outside business hours—the likelihood of a mistake is significantly
increased.

If the code freeze exceptions process also involves sign-off from a
named person or small group, those people may also not be available
when needed, potentially extending the incident until they can be
reached.

#### Changes can be rushed to ship before the freeze

If a code freeze is well publicised, teams may want to make sure their
work is shipped before the code freeze to avoid being blocked by it.
This can often mean that the team rushes to include changes that aren't
ready yet, and which may not have been fully tested. These rushed
changes may risk the stability and predictability of the system such
that it suffers an outage during the code freeze, requiring further
changes (or rolling back of changes) to resolve it.

#### Changes made during the code freeze are waste until they can be released

From the perspective of a system's user, any work to change that system
whose results aren't released to them are a form of waste. This means
that any changes made during a code freeze that are unable to be
released to users (or progress toward users) are a form of wasted
effort.

This creates the risk that, by the time the change can be released, it
will not meet the user's need and, thus, will have to be removed or
replaced. The longer the change is held back by the code freeze, the
greater the risk of any change being waste becomes.

#### Batches of changes shipped immediately after the code freeze are high risk

If changes are made to the system but not released during a code
freeze, those changes will need to be released after the code freeze is
lifted. When that happens, there may be a large batch of changes
waiting to be released.

If these changes are all released at once or in quick succession and an
issue occurs, their interactions may not be clearly understood,
increasing the risk they present to the system compared to being
released independently. Further, releasing them as a batch makes
remediation of any issues that occur more complicated.

#### Change freezes are typically ill-defined, creating ambiguity

When change freezes are instigated, they often have an unclear or
extended time-frame, or are applied to any systems that interact with a
system undergoing significant change. This can have unexpected impacts,
and extends those risks described above to every affected system and all
their connections, creating a growing sphere of increased risk around
the system undergoing a change freeze.

Change freezes often cannot be applied to certain systems, however: for
example, many suppliers' practices and contracts are such that they do
not follow requested change freezes. Typically, this is because they
cannot accept the risks described above impacting other users of their
systems, especially in cloud-hosted or other multi-tenant environments.
If these suppliers require changes during a code freeze, the changes
may have to be made through an exceptional process (with all the risks
that entails), or risk violating the supplier's contract.

### Code freezes can be appropriate in limited circumstances

A code freeze may, despite all the risks outlined above, still be
appropriate for your system if all these conditions are true:

- The code freeze only applies to one system, or a small, closely
  related cluster of systems, all maintained by a group working on one
  problem.
- The code freeze is time-limited to a very short window of at most a
  few days, preferably outside working hours.
- No other work is planned on the system under code freeze during the
  specified window.
- Confidence in the team's ability to change the system predictably and
  regularly is low, and the effort to raise this confidence is
  significantly higher than the risk of the code freeze, or the work
  the code freeze permits would enable such changes.
- Work is planned, after the code freeze, to remove or reduce the need
  for future code freezes.
- The process to request exceptions to the code freeze is well
  documented and understood by all those who may be impacted by it
  (including teams whose systems interact with the system under code
  freeze).

If you cannot meet all those conditions, a code freeze will likely
introduce more risk to your system. In that case, you should work to
either meet these conditions or, preferably, iterate the system such
that a code freeze is not required to make changes.

## Licence

The text quoted in this file comes from <https://github.com/ministryofjustice/technical-guidance>, published under the MIT licence. Its notice is reproduced as that licence requires:

> MIT License
>
> Copyright (c) 2020-2022 Crown Copyright (Ministry of Justice)
>
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all
> copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE.
