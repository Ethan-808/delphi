const reviewed=[
['2024-01-09',9,'HPE','Juniper Networks',14000,'Equity value','1043604/000119312524005659/d107225dex991.htm','Does combining campus networking and data center products improve cross-selling?'],
['2024-01-16',5,'Synopsys','Ansys',35000,'Enterprise value','883241/000119312524008120/d720113dex991.htm','How could chip design customers benefit from physical simulation tools?'],
['2024-04-24',3,'IBM','HashiCorp',6400,'Enterprise value','1720671/000119312524114310/d804229dex991.htm','Can infrastructure automation increase demand for IBM hybrid cloud services?'],
['2024-07-25',5,'KKR + Dragoneer','Instructure',4800,'Enterprise value','1841804/000119312524184366/d873629dex991.htm','How predictable are education software renewals over a buyout holding period?'],
['2024-09-05',4,'Salesforce','Own',1900,'Cash net of existing stake','1108524/000110852424000024/a090524-ex991pressrelease.htm','How much data protection revenue could come from existing CRM accounts?'],
['2024-09-24',5,'Blackstone + Vista','Smartsheet',8400,'Transaction value','1366561/000162828024041152/exhibit991-8xk.htm','Which costs could the buyers reduce without hurting customer retention?'],
['2024-10-30',5,'Siemens','Altair',10600,'Equity value','1701732/000119312524247635/d859065ddefa14a.htm','How does this simulation purchase compare with the Ansys deal?'],
['2025-03-18',4,'Google','Wiz',32000,'Cash before adjustments','1652044/000165204425000027/googexhibit99131825.htm','Why would customers on competing clouds keep using Wiz after the acquisition?'],
['2025-04-17',7,'Global Payments','Worldpay',24250,'Transaction valuation','1136893/000119312525083595/d934755d8k.htm','How would you separate merchant processing synergies from the concurrent issuer divestiture?'],
['2025-05-27',3,'Salesforce','Informatica',8000,'Equity net of existing stake','1108524/000119312525126271/d866821dex991.htm','How might better data quality affect adoption of enterprise AI tools?'],
['2025-07-30',4,'Palo Alto Networks','CyberArk',25000,'Equity value','1598110/000110465925071959/tm2522061d1_ex99-1.htm','How would a decline in the buyer’s share price affect stock consideration?'],
['2025-12-02',0,'Marvell','Celestial AI',3250,'Upfront only','1835632/000119312525305289/d34367dex991.htm','Why tie additional consideration to future revenue instead of paying everything upfront?']
]

// USD millions. Null keeps per-share-only records out of aggregate consideration.
reviewed.push(
['2026-09-21',7,'Priore investor group','Priority Technology',null,'$8.05 per share','1653558/000121390026101653/ea030604701ex99-1.htm','Which shares are already owned by the investor group, and how would you adjust the funding requirement?'],
['2026-10-15',7,'GTCR-led consortium','CCC Intelligent Solutions',6100,'Enterprise value','1818201/000119312526422320/d140608dex991.htm','How would insurer retention and claims volume affect debt capacity?'],
['2026-10-20',5,'Salesforce','Braze',5660,'Enterprise value','1108524/000119312526425881/d516983dex991.htm','Which overlapping customer engagement products could reduce expected revenue synergies?'],
['2026-10-29',11,'DoorDash','Instacart',17000,'Equity value','1579091/000119312526437075/d171568dex991.htm','Could higher grocery order density improve delivery economics enough to justify the premium?'],
['2026-11-02',9,'Marvell','Lumentum',115000,'Implied EV at unaffected prices','1633978/000119312526442758/d163169dex991.htm','Why can the announcement enterprise value differ so sharply from preliminary purchase accounting in a stock deal?'],
['2026-11-19',7,'TPG + Corpay','BILL',6000,'Fully diluted equity','1786352/000119312526469396/d176726dex991.htm','What economics does a payments partner bring to a sponsor-led acquisition?'],
['2026-11-23',5,'KnowledgeWorks Global','Research Solutions',null,'$3.25 per share','1386301/000110465926130872/tm2630413d1_ex99-1.htm','Which fully diluted share count would you use to estimate equity value from the offer price?']
)
// Link specific accessions, never all filings from the same company.
const crosswalk={
 '000121390026128438':'Priority Technology','000114036126045928':'CCC Intelligent Solutions',
 '000114036126045933':'Braze','000114036126048031':'Instacart',
 '000110465926133358':'Lumentum','000110465926138474':'Lumentum','000110465926140133':'Lumentum',
 '000110465926133339':'Lumentum','000119312526502188':'BILL','000114036126048888':'Research Solutions',
 '000114036124019383':'Ansys'
}
