# Research Notes

## CIN structure

The assignment's CIN structure is treated as:

`[L or U][5 digits][2 letters][4 digits][3 letters][6 digits]`

This is implemented with the regular expression `^[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$`.

- The first character distinguishes L (Listed) from U (Unlisted).
- Characters 2–6 are the industry/activity code.
- Characters 7–8 are the state/UT code.
- Characters 9–12 are the incorporation year.
- Characters 13–15 are the company category/type code.
- Characters 16–21 are the registration sequence.

A future incorporation year is a hard invalid result. Before 1850 is displayed as a warning because the assignment specifies that unusually old values should not be automatically invalid.

## LLPIN assumption

The supplied assignment gives `AAA-1234` as an example and requires a conservative format check. This app therefore uses `^[A-Z]{3}-[0-9]{4}$`. This is an observed format assumption, not a claim that every official LLPIN variation is covered or that the value proves an LLP exists.

## Reference mappings

The app includes known two-letter state/UT codes and the following category codes supported by the assignment: PLC, PTC, GOI, SGC, NPL, and OPC. Unknown codes remain warnings rather than hard validation failures.

AP is preserved as a legacy/historical state code and TG is mapped to Telangana. State and category mappings are reference aids, not live MCA records.

## Official sources

- MCA portal: https://www.mca.gov.in/content/mca/global/en/mca/fo-llp-services.html
- MCA Find CIN: https://www.mca.gov.in/content/mca/global/en/mca/fo-llp-services/findCinFinalSingleCom.html
- MCA Find LLPIN: https://www.mca.gov.in/content/mca/global/en/mca/fo-llp-services/find-llpin.html
- MCA AP to TG conversion: https://www.mca.gov.in/Ministry/pdf/AP_to_TG.pdf
- ASI Instruction Manual: https://descg.gov.in/pdf/asi/manual/ASI_Instruction_Manual_2016-17.PDF

The MCA public pages could not be read by the web fetch tool because they returned HTTP 403. The implementation still uses the CIN and LLPIN formats explicitly supplied by the assignment and its primary format prompt.

## Confirmed vs. assumptions

Confirmed by the assignment: CIN length and segment pattern, LLPIN example format, 500-line limit, future-year hard check, unknown-reference warnings, and format-only scope.

Assumption/limitation: LLPINs beyond the supplied format and the completeness of all industry, state, and category mappings require live official confirmation.
