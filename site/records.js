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

// Reviewed against the linked announcement exhibits. Count at announcement regardless of later outcome.
reviewed.push(
['2024-04-22',5,'CoStar','Matterport',2100,'Equity value','1819394/000110465924049762/tm2411308d2_ex99-1.htm','Why was enterprise value below equity value, and how could virtual tours raise marketplace conversion?'],
['2024-08-19',2,'AMD','ZT Systems',4900,'Including up to $400M contingent','2488/000119312524202457/d808469dex991.htm','How much would AMD pay without the contingent portion? Which integration milestones could justify the difference?'],
['2025-03-10',5,'ServiceNow','Moveworks',2850,'Cash and stock before adjustments','1373715/000137371525000096/prmavericks3-10.htm','Does enterprise search give ServiceNow a new distribution channel or replace existing features?'],
['2025-03-10',11,'Rocket Companies','Redfin',1750,'Equity value','1382821/000162828025011457/exhibit991-8xk31025.htm','What mortgage conversion rate would justify acquiring a brokerage instead of buying leads?'],
['2025-07-07',2,'CoreWeave','Core Scientific',9000,'Implied equity at announcement','1839341/000119312525155925/d52423dex991.htm','How does owning a data center change fixed costs and leverage compared with leasing it?'],
['2025-09-22',0,'Ciena','Nubis Communications',270,'Cash before adjustments','936395/000162828025042266/a250922pressrelease.htm','What makes optical interconnects valuable as compute clusters scale?'],
['2025-11-19',3,'Palo Alto Networks','Chronosphere',3350,'Cash and replacement awards','1327567/000132756725000032/ex992pressrelease.htm','How much overlap is there between the buyers of observability and security software?'],
['2025-12-08',3,'IBM','Confluent',11000,'Enterprise value','1699838/000110465925119082/tm2532777d3_ex99-1.htm','How might a real-time data layer help IBM sell additional cloud services?'],
['2026-05-04',2,'Lattice Semiconductor','AMI',1650,'Cash-free and debt-free','855658/000143774926014654/ex_955285.htm','How would adding firmware affect the mix of licensing revenue and semiconductor sales?']
)

reviewed.push(
['2024-07-11',7,'Bain Capital','Envestnet',4500,'Transaction value','1337619/000121390024060651/ea020926101ex99-1_envestnet.htm','How sensitive are platform fees to market movements and advisor retention?'],
['2025-01-07',5,'Paychex','Paycor',4100,'Enterprise value','1839439/000119312525002903/d856120dex991.htm','Which payroll costs could be consolidated without increasing customer churn?'],
['2025-02-07',3,'Turn/River Capital','SolarWinds',4400,'Enterprise value','1739942/000119312525022306/d910729dex991.htm','How much leverage can recurring maintenance and subscription revenue support?'],
['2025-08-21',5,'Workday','Paradox',null,'No aggregate entered','1327811/000132781125000182/wday-082125x991.htm','Which recruiting workflows would customers pay for separately from core HCM?'],
['2025-09-11',4,'F5','CalypsoAI',180,'Purchase consideration','1048695/000104869525000143/ex991-item7019112025.htm','Can F5 distribute AI security to existing application security customers?']
)
