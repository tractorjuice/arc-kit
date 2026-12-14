# Ministry of Justice: Using Third-Party Open Source Products

<!-- markdownlint-disable MD004 MD010 MD024 MD026 MD036 MD040 MD049 -->

The MoJ's standard "Using 3rd-party open source products", copied whole: the five criteria for identifying a truly open source product. The licensing page's rule on reusing others' work is `MOJ-LIC-03` in `moj-engineering.md`.

- **Source**: MoJ technical guidance, built from <https://github.com/ministryofjustice/technical-guidance> at commit `14442f39d` (full SHA `14442f39dce4f66e4942559efdc52ad11dcc5f23`, 2026-10-30).
- **Built by**: `scripts/uk-moj/build-references.py`. Do not edit by hand; rebuild instead.
- **Licence**: MIT, Crown Copyright (Ministry of Justice). The notice is at the end of this file.
- **Not an MoJ document**: ArcKit's community Ministry of Justice overlay copies this text; the Ministry of Justice did not make, check or endorse the overlay.
- **Identifiers**: the criterion numbers (`MOJ-OSS-01` to `MOJ-OSS-05`) are ArcKit's, in page order. The MoJ does not number them.

## Index

| ID | Criterion | Page |
|---|---|---|
| MOJ-OSS-01 | The code is maintained by a mature, diverse community | Using 3rd-party open source products |
| MOJ-OSS-02 | The responsiveness of the community to emerging security issues is acceptable, given the context of use | Using 3rd-party open source products |
| MOJ-OSS-03 | A broad community supports users of the product outside official forums | Using 3rd-party open source products |
| MOJ-OSS-04 | Multiple independent suppliers offer commercial support for advanced use | Using 3rd-party open source products |
| MOJ-OSS-05 | No closed source extensions or plug-ins are required for normal operation or scaling | Using 3rd-party open source products |

## Using 3rd-party open source products

- **Page**: <https://developer-portal.service.justice.gov.uk/docs/ministry-of-justice-technical-guidance/standards/using-3rd-party-open-source-products>
- **Source file**: <https://github.com/ministryofjustice/technical-guidance/blob/main/source/documentation/standards/using-3rd-party-open-source-products.html.md.erb>
- **Last reviewed**: 2024-11-28
- **Review every**: 3 months
- **Owner channel**: #operations-engineering-alerts

In order to make effective commercial decisions, it is important to recognise
the characteristics of open source software that we find desirable. These
include:

* Avoidance of vendor or proprietary 'lock-in'.
* Flexibility of customisation.
* Faster and more transparent patching and security fixes.
* Highly cost effective.
* Common convergence on standards.
* Transparent record of development.

However, many organisations ‘open’ their code, but monetise the software through
means that restrict the freedom of the user. Some open source software does not
have a strong community, and can be risky to use should problems arise which the
MOJ does not understand how to resolve.

### Criteria for identifying truly open-source products

Each of these criteria should be considered for the product in question. If it
doesn't meet any one of them, you should understand what risks that presents and
consider if that risk is acceptable.

#### MOJ-OSS-01: The code is maintained by a mature, diverse community

If the code for the product you're evaluating doesn't have an active community
working on it, the software presents a sustainability and security risk to the
MOJ.

There is no established method for assessing the maturity of open source
communities, however factors to consider include:

- The activity of its contributors and contributions (regular commits)
- Healthy throughput for issues
- The patterns of its release history
- Active discussion lists
- The health and diversity of its community of users
- Trust established through longevity of use
- The ecosystem it belongs to (other projects/products being built using the code)

#### MOJ-OSS-02: The responsiveness of the community to emerging security issues is acceptable, given the context of use

If the open source code is used for a critical security function, the community
must be very responsive to emerging vulnerabilities.  Equally, a much slower
response is acceptable for non-critical code libraries.

Responses should include healthy discussion of the severity/validity of a given
issue, and timely fixes for vulnerabilities which are deemed to be serious.

#### MOJ-OSS-03: A broad community supports users of the product outside official forums

Without community engagement, we are reliant on support through the vendor. This
usually means that we should consider the product as a commercial product, and
evaluate it alongside others with licensing and support costs.

#### MOJ-OSS-04: Multiple independent suppliers offer commercial support for advanced use

Truly open source products are surrounded by ecosystems of independent suppliers
that are able to offer support. Without such an ecosystem, we risk getting
locked in to uncompetitive support contracts depending on single suppliers.

#### MOJ-OSS-05: No closed source extensions or plug-ins are required for normal operation or scaling

Truly open source products don't require the purchase or licensing of closed
source extras to operate at scale. If products can only be operated at scale by
purchasing closed-source plug-ins, this could introduce commercial implications
over time.

### Other Considerations

GDS guidance on [choosing technology](https://www.gov.uk/service-manual/technology/choosing-technology-an-introduction#what-to-consider-when-choosing-technology) and the [technology code of practice](https://www.gov.uk/government/publications/technology-code-of-practice/technology-code-of-practice) should also be considered.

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
