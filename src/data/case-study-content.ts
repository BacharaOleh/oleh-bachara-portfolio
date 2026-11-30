import type { Lang } from "@/data/portfolio-data";

export type FeaturedProjectId =
  | "san-pajda-automation"
  | "goodvalley-automation"
  | "wfm-industrial-mes"
  | "embedded-mesh-iot";

type CaseSection = { title: string; body: string };

export type CaseStudyContent = {
  index: string;
  type: string;
  period: string;
  role: string;
  scope: string;
  outcome: string;
  artLabel: string;
  sections: CaseSection[];
};

export const FEATURED_PROJECT_IDS: FeaturedProjectId[] = [
  "san-pajda-automation",
  "goodvalley-automation",
  "wfm-industrial-mes",
  "embedded-mesh-iot",
];

export const CASE_STUDY_CONTENT: Record<Lang, Record<FeaturedProjectId, CaseStudyContent>> = {
  en: {
    "san-pajda-automation": {
      index: "01",
      type: "Industrial Automation, Turbomixer SCADA & Oven Energy Optimization",
      period: "Fabryka Ciastek San-Pajda Sp. z o.o. (Jarosław)",
      role: "Lead Industrial Automation Engineer",
      scope: "Siemens S7 PLC (ST IEC 61131-3), SCADA WinCC, Turbomixer Aeration, PID Loops, Gantt 57d",
      outcome: "+33% baking throughput, 71,124 PLN/year verified gas savings, 57-day full cycle commissioning (25.4k PLN direct CAPEX).",
      artLabel: "Turbomixer SCADA & Oven Lines",
      sections: [
        {
          title: "01 // Industrial Context & Plant Modernization",
          body: "Fabryka Ciastek San-Pajda Sp. z o.o. in Jarosław operates high-capacity confectionery baking lines producing sponge cakes, biscuits, and meringues. Facing rising natural gas tariffs and manual batch inconsistencies, the plant initiated an urgent modernization to automate continuous dough aeration and eliminate severe thermal baking bottlenecks across its continuous tunnel ovens.",
        },
        {
          title: "02 // Engineering Bottlenecks & Operational Constraints",
          body: "Continuous meringue production demands unwavering batter aeration density before depositing onto baking conveyors. Manual batch mixing caused severe aeration swings, forcing tunnel oven operators to constantly readjust gas burner flame heights manually. This destabilized the multi-zone PID thermal equilibrium and generated high fuel losses. Furthermore, the intermediate meringue depositing line utilized an inefficient rectangular grid, leaving one-third of the baking conveyor surface underutilized.",
        },
        {
          title: "03 // Hardware Architecture & Siemens S7 PLC Integration",
          body: "Architected a turnkey control and upper-level SCADA supervisory platform centered on a Siemens S7-1200 PLC programmed strictly in Structured Text (IEC 61131-3) via TIA Portal. The 9-stage automated cycle orchestrates raw egg dispensing, flour and ammonium carbonate gravimetric weighing, pressurized dough pumping into the continuous Turbomixer aeration chamber, delivery to the Oskar depositor, and dual-tank level equalization with pre-accident alarm interlocking.",
        },
        {
          title: "04 // Meringue Dispenser Geometry & Oven PID Tuning",
          body: "Re-engineered the coordinate depositing cycle on the forming machine for intermediate meringues (bezy średnie). Migrated from an inefficient rectangular 4×5 grid (20 pcs/segment, 72 per tray) to a dense staggered hexagonal nesting layout (4×6 grid, 24 pcs/segment, 108 per tray), expanding conveyor tray utilization by +33% without product coalescence. Re-tuned oven burner PID firing curves to maintain stable baking zone temperatures under the increased product volume.",
        },
        {
          title: "05 // Mathematical ROI: Gas Fuel Savings Calculation",
          body: "Because tray capacity increased by +33%, each oven cycle produced a third more finished goods per cubic meter of natural gas. Across the 3 tunnel ovens (80 kW thermal rating each) operating 252 days per year with meringue production occupying 50% of annual runtime (T1 = 1,008 hours/year) at a natural gas commercial tariff of 0.294 PLN/kWh gross, the verified annual savings are: 1,008 h × 0.294 PLN/kWh × 80 kW × 3 ovens = 71,124.48 PLN / year. The direct payback period cleared in under 5 months solely from natural gas savings.",
        },
        {
          title: "06 // Gantt Execution Timeline & Maintenance Handover",
          body: "Executed the entire project on a strict 57-day Gantt timeline (12.04.2025–01.07.2025) within an economical CAPEX of 25,400 PLN (464 engineering hours at 50 PLN/h = 23,200 PLN labor + 2,200 PLN materials, custom electronic interface modules, and 3D-printed enclosure mounts). Delivered complete EPLAN Electric P8 schematics, UR maintenance dossiers, operator HMI manuals, and CE-compliant safety interlocking.",
        },
      ],
    },
    "goodvalley-automation": {
      index: "02",
      type: "Industrial Processing, Line PLC Optimization, MES & Mesh Telemetry",
      period: "Goodvalley Agro-Industrial Complex (Przechlewo)",
      role: "Industrial Automation & Commissioning Engineer",
      scope: "Siemens S7-1500 (ST), TIA Portal, Sensor De-Jitter, Plant MES, workTime WFM, ESP-NOW Mesh, Energy Telemetry",
      outcome: "-40% reduction in micro-downtime, plant-wide MES & mesh telemetry, automated energy meter audits, shopfloor warehouse picking system.",
      artLabel: "Goodvalley Plant Automation",
      sections: [
        {
          title: "01 // Agro-Industrial Complex Overview (Przechlewo Facility)",
          body: "Goodvalley Agro-Industrial Complex in Przechlewo is one of Central Europe's largest vertically integrated agri-food processing facilities, operating 24/7 slaughter, meat portioning, multi-stage thermoforming, vacuum packaging, and automated sorting lines under strict cold-chain and hygiene standards.",
        },
        {
          title: "02 // High-Speed Line Bottlenecks & Sensor Jitter",
          body: "High-throughput packaging lines (over 1,200 pcs/hour) experienced repeated micro-stoppages. Moisture and condensation on wet stainless-steel conveyor belts caused optical and inductive sensor signal bounce, falsely triggering machine safety interlocks and container jams. Every unscheduled 10-second micro-stop propagated upstream, causing production delays and heat-sealing inconsistencies.",
        },
        {
          title: "03 // PLC Logic Refactoring & TIA Portal De-Jitter Filtering",
          body: "Conducted deep electrical diagnostics and systematically refactored the Siemens S7-1500 PLC control logic in TIA Portal using Structured Text (IEC 61131-3). Implemented digital debouncing algorithms and time-windowed signal validation filters that ignored optical surface reflections while detecting genuine container edges with microsecond precision, cutting unscheduled line downtime by -40% and raising line availability to 99.4%.",
        },
        {
          title: "04 // Plant-Wide MES Deployment & workTime WFM Dispatching",
          body: "Architected and integrated the plant MES core with the workTime Workforce Management (WFM) platform. The system coordinates multi-shift operator dispatching, tracks individual line workstations, verifies mandatory hygiene zone access, and logs shift throughput directly to PostgreSQL databases, eliminating manual paper tracking.",
        },
        {
          title: "05 // Distributed ESP-NOW Mesh & Industrial Energy Telemetry",
          body: "Solved the challenge of factory telemetry without invasive cable routing through sanitized wash-down zones. Engineered decentralized wireless mesh telemetry nodes on ESP32-C6 microcontrollers communicating over ESP-NOW (<10ms packet latency), interfacing directly with high-voltage industrial electricity meters over RS-485 Modbus RTU to log machine energy consumption and power factor telemetry in real time.",
        },
        {
          title: "06 // Maintenance Spare Parts & Tool Dispensing WMS",
          body: "Designed and deployed custom warehouse management software for the maintenance department (UR). Automated the cataloging, inventory threshold tracking, and rapid automated dispensing of line tooling, spare servomotors, valves, and optical sensors, cutting maintenance technician search time by 25% during critical line changeovers.",
        },
      ],
    },
    "wfm-industrial-mes": {
      index: "03",
      type: "Industrial MES & Factory Telemetry",
      period: "Industrial Automation Platform",
      role: "Lead Full-Stack Architect",
      scope: "Python FastAPI, SCADA/MES Integration, OPC UA & MQTT Telemetry, React 19 Canvas, Raspberry Pi Edge",
      outcome: "Automated machine dispatching and floor telemetry achieving same-day parcel dispatch SLA under 12 hours.",
      artLabel: "MES Telemetry & Dispatch",
      sections: [
        {
          title: "01 // Manufacturing Execution System (MES) Architecture",
          body: "Developed an end-to-end industrial software platform built to bridge upper-level ERP order streams directly with workshop CNC machinery, assembly benches, and shift operators. The system coordinates order dispatching, machine routing, and operational states across the entire factory floor.",
        },
        {
          title: "02 // Queue Bottlenecks & Real-Time Production Scheduling",
          body: "Manufacturing shops face rapid order ingestion that easily creates queue bottlenecks at CNC routers, laser cutters, and assembly stations. Traditional batch paperwork creates opacity regarding actual machine workloads, tool wear states, and order progress, leading to missed shipping SLAs and idle operator time.",
        },
        {
          title: "03 // Asynchronous Python FastAPI Engine & Relational Modeling",
          body: "Engineered high-throughput, non-blocking REST and WebSocket services in Python FastAPI backed by PostgreSQL and TimescaleDB for time-series telemetry. The engine handles concurrent state updates from floor stations, recalculates dynamic production priorities, and schedules jobs onto available machines based on tool readiness and material availability.",
        },
        {
          title: "04 // Real-Time 60 FPS HTML5 Canvas Digital Twin Floor Plan",
          body: "Created an interactive, browser-based 2D digital twin of the factory floor using React 19 and HTML5 Canvas. The interface renders the physical floor plan at a locked 60 FPS, displaying live machine spindle RPM, temperature telemetry, work-in-progress (WIP) batches, and operator presence without DOM overhead or browser memory leaks.",
        },
        {
          title: "05 // Edge Gateway Continuity & Zero Punch Loss Standard",
          body: "Industrial floor environments must tolerate network link drops. Deployed local edge gateway buffers utilizing transactional offline SQLite queues on Raspberry Pi hardware. Operator clock-ins, batch step completions, and machine telemetry are buffered locally and automatically sync back upon link recovery, delivering a verified 100% Zero Punch Loss record.",
        },
        {
          title: "06 // Verified Production SLA: Same-Day Dispatch under 12 Hours",
          body: "The end-to-end MES integration reduced order intake-to-dispatch latency from 36 hours down to under 12 hours, guaranteeing same-day shipping SLAs for priority orders. Machine utilization improved through automated queue load balancing, while scrap rates dropped due to live tool wear telemetry alerts.",
        },
      ],
    },
    "embedded-mesh-iot": {
      index: "04",
      type: "Distributed Embedded Mesh & Edge IoT",
      period: "Embedded Systems R&D",
      role: "Embedded Systems Engineer",
      scope: "ESP32-C6, PlatformIO, ESP-NOW Protocol, RS485, Wiegand, FreeRTOS",
      outcome: "Sub-10ms packet delivery and ≥ 99.2% uptime across harsh industrial environments without external routers.",
      artLabel: "ESP-NOW Mesh Network",
      sections: [
        {
          title: "01 // Industrial RF Challenges & Conventional Wi-Fi Fragility",
          body: "Industrial factory environments are notoriously hostile to standard wireless networking: thick reinforced concrete, dense steel machinery racks, electromagnetic interference (EMI) from high-power variable frequency drives (VFDs), and shifting metallic barriers. Standard central Wi-Fi routers experience severe packet loss, high latency jitter (50–250ms), and permanent blind spots.",
        },
        {
          title: "02 // Zero-Router P2P Mesh Architecture on ESP32-C6 (RISC-V)",
          body: "Engineered an autonomous, decentralized peer-to-peer (P2P) wireless mesh architecture utilizing Espressif ESP32-C6 microcontrollers (32-bit RISC-V @ 160MHz with native 2.4GHz Wi-Fi 6 and IEEE 802.15.4). Nodes operate completely without an external wireless router, cellular hub, or corporate AP infrastructure.",
        },
        {
          title: "03 // ESP-NOW Layer 2 Protocol & Dynamic Packet Routing",
          body: "Implemented transmission via the connectionless ESP-NOW protocol utilizing IEEE 802.11 Layer 2 MAC action frames. By eliminating the multi-second TCP three-way handshake, SSID discovery, and DHCP lease acquisition, packet delivery is accomplished in under 10 milliseconds with dynamic multi-hop routing around physical obstacles.",
        },
        {
          title: "04 // RS-485 Fieldbus & Wiegand Access Protocol Bridging",
          body: "Each hardware mesh node functions as an industrial interface bridge, integrating half-duplex RS-485 transceivers for Modbus RTU telemetry acquisition from machine PLCs and pulse-timed Wiegand 26/34-bit interfaces for RFID access control terminals, protected by optocouplers and TVS diode transient suppression.",
        },
        {
          title: "05 // Hardened Raspberry Pi Gateway with Read-Only Rootfs",
          body: "To bridge the mesh with cloud databases, developed an industrial Raspberry Pi edge gateway running hardened Linux. The system implements an overlayfs Read-Only Rootfs partition and external hardware watchdog, completely preventing filesystem corruption during abrupt factory power cuts.",
        },
        {
          title: "06 // Dynamic Failover Benchmark & Uptime Telemetry",
          body: "Validated system resilience through destructive test bench benchmarks: killing an intermediate relay node during active 100-packet/second RS-485 telemetry transmission triggers automatic neighbor discovery and path rerouting in just 6.4 milliseconds, without dropping a single packet and maintaining verified ≥99.2% industrial uptime.",
        },
      ],
    },
  },
  pl: {
    "san-pajda-automation": {
      index: "01",
      type: "Automatyzacja SCADA & Efektywność Energetyczna Pieca",
      period: "Fabryka Ciastek San-Pajda Sp. z o.o. (Jarosław)",
      role: "Główny Inżynier Automatyk",
      scope: "Siemens S7-1200 (ST IEC 61131-3), WinCC SCADA, Algorytmy PID Palników Gazowych, TIA Portal",
      outcome: "Wdrożenie integracji SCADA w 57 dni (CAPEX: 25.4k PLN); +33% wydajności pieca i 71 124 PLN/rok udokumentowanych oszczędności gazu.",
      artLabel: "SCADA Turbomikser & Piec Gazowy",
      sections: [
        {
          title: "01 // Kontekst Przemysłowy & Modernizacja Zakładu",
          body: "Fabryka Ciastek San-Pajda Sp. z o.o. w Jarosławiu prowadzi wielkoseryjną produkcję wyrobów cukierniczych: ciastek, biszkoptów oraz bezów na przelotowych piecach tunelowych. W obliczu rosnących cen gazu ziemnego zakład stanął przed koniecznością modernizacji procesu napowietrzania ciasta oraz optymalizacji termicznej pieców, gdzie ręczne dozowanie i wahania gęstości ciasta prowadziły do destabilizacji stref pieczenia i nieuzasadnionych strat paliwa.",
        },
        {
          title: "02 // Wąskie Gardła Inżynierskie & Źródła Strat Cieplnych",
          body: "Ciągła produkcja bezów wymaga rygorystycznej powtarzalności stopnia napowietrzenia masy przed podaniem do maszyny formującej Oskar. Niestabilność gęstości ciasta wymuszała częste ręczne korekty nastaw palników gazowych, co rozregulowywało pętle regulacji temperatury i powodowało nadmierne zużycie gazu. Równocześnie przestarzała prostokątna siatka dozowania na blachach ograniczała przepustowość pieca i wymuszała częstsze mycie form.",
        },
        {
          title: "03 // Architektura Sterowania PLC Siemens S7 w Structured Text",
          body: "Zaprojektowałem nadrzędny układ sterowania i nadzorczą stację SCADA w oparciu o sterownik Siemens S7-1200 oprogramowany w języku Structured Text (IEC 61131-3) w środowisku TIA Portal. Zautomatyzowano 9-etapowy cykl technologiczny: wylewanie masy jajowej, naważanie mąki i składników sypkich, pompowanie do turbomiksera napowietrzającego, transfer do maszyny formującej oraz dynamiczne wyrównywanie poziomu ciasta w obu baniakach z sygnalizacją stanów przedawaryjnych.",
        },
        {
          title: "04 // Geometria Dozowania Bezów & Strojenie Krzywych PID",
          body: "Przeprogramowałem cykl koordynatowy formierki dla bezów średnich: zamieniłem tradycyjną siatkę prostokątną 4×5 (20 szt./segment, 72 szt./blachę) na gęstą rozkładkę szachownicową ze zsuwem rzędów 4×6 (24 szt./segment, 108 szt./blachę), co przyniosło natychmiastowy wzrost pojemności blachy o +33% bez ryzyka zrastania się wyrobów w fazie rozrostu. Zestroiłem pętle PID stref grzewczych pieca pod stabilną, zwiększoną masę wsadu.",
        },
        {
          title: "05 // Matematyczny Rachunek Oszczędności Gazu (71.1k PLN/rok)",
          body: "Zwiększenie obsady blach o +33% oznacza, że piec wypieka o jedną trzecią więcej wyrobów w tym samym czasie palenia palników. Przy pracy 3 pieców tunelowych (każdy o mocy cieplnej 80 kW), 252 dniach roboczych w roku i 50% czasie pracy linii przeznaczonym na bezy (T1 = 1008 h/rok) przy cenie gazu 0.294 PLN/kWh brutto: 1008 h × 0.294 PLN/kWh × 80 kW × 3 piece = 71 124.48 PLN / rok. Inwestycja zwróciła się w niecałe 5 miesięcy z samych oszczędności gazu.",
        },
        {
          title: "06 // Harmonogram Gantta, Budżet CAPEX & Przekazanie do UR",
          body: "Projekt zrealizowano w rygorystycznym harmonogramie 57 dni roboczych (12.04.2025–01.07.2025) w budżecie 25 400 PLN (464 roboczogodziny inżynierskie po 50 PLN/h = 23 200 PLN + 2 200 PLN materiały, podzespoły i druk 3D). Dostarczono kompletną dokumentację w EPLAN Electric P8, procedury serwisowe dla działu Utrzymania Ruchu (UR), instrukcje operatorskie HMI oraz atestowane blokady bezpieczeństwa maszynowego CE.",
        },
      ],
    },
    "goodvalley-automation": {
      index: "02",
      type: "Optymalizacja Linii PLC, Platforma MES & Telemetria Mesh",
      period: "Kompleks Agroprzemysłowy Goodvalley (Przechlewo)",
      role: "Inżynier ds. Automatyzacji i Uruchomień Przemysłowych",
      scope: "Siemens S7-1500 (ST), TIA Portal, Filtracja Czujników, Platforma MES, workTime WFM, ESP-NOW Mesh, Telemetria Energii",
      outcome: "-40% mikroprzestojów, wdrożenie MES i sieci mesh, telemetria liczników energii, oprogramowanie magazynu części.",
      artLabel: "Automatyzacja Zakładu Goodvalley",
      sections: [
        {
          title: "01 // Kompleks Przemysłowy Goodvalley w Przechlewie",
          body: "Kompleks agroprzemysłowy Goodvalley w Przechlewie to jeden z najnowocześniejszych w Europie Środkowej zakładów przetwórstwa rolno-spożywczego o pełnym obiegu zamkniętym. Zakład prowadzi ciągłą produkcję 24/7 na liniach rozbioru, porcjowania, termoformowania, pakowania próżniowego i automatycznego sortowania w reżimie chłodniczym i sanitarnym.",
        },
        {
          title: "02 // Problemy Szybkich Linii & Drgania Czujników",
          body: "Szybkie linie pakujące (ponad 1200 szt./h) borykały się z chronicznymi mikroprzestojami. Wilgoć, para i refleksy świetlne na mokrych taśmach ze stali kwasoodpornej wywoływały drgania styków (jitter) czujników optycznych i indukcyjnych, co generowało fałszywe sygnały awarii i zacięcia siłowników. Każde 10-sekundowe zatrzymanie powodowało spiętrzenia tacek i straty wydajności.",
        },
        {
          title: "03 // Refaktoring PLC w TIA Portal & Cyfrowy De-Jitter",
          body: "Przeprowadziłem audyt diagnostyczny i zrefaktoryzowałem programy sterowników Siemens S7-1500 w środowisku TIA Portal (Structured Text, IEC 61131-3). Zaimplementowałem programowe filtry de-jitter i czasowe okna koincydencji sygnałów, które ignorowały refleksy cieczy i drgania mechaniczne, precyzyjnie wykrywając krawędzie tacek. Zredukowało to nieplanowane mikroprzestoje o -40% i ustabilizowało wskaźnik OEE linii na poziomie 99.4%.",
        },
        {
          title: "04 // Zakładowa Platforma MES & Dyspozytornia workTime WFM",
          body: "Zaprojektowałem i wdrożyłem rdzeń zakładowej platformy MES zintegrowany z dyspozytornią czasu pracy workTime (WFM). System automatycznie ewidencjonuje obsadę zmianową, monitoruje stan poszczególnych gniazd produkcyjnych, weryfikuje uprawnienia wejścia do stref higienicznych oraz rejestruje wolumen produkcji bezpośrednio w bazie PostgreSQL.",
        },
        {
          title: "05 // Rozproszony Mesh ESP-NOW & Telemetria Energii",
          body: "Rozwiązałem problem monitoringu maszyn w strefach zmywalnych bez kucia posadzek i ciągnięcia kabli. Opracowałem bezprzewodowe węzły telemetryczne na mikrokontrolerach ESP32-C6 w sieci mesh ESP-NOW (<10ms opóźnienia), które przez magistralę RS-485 Modbus RTU pobierają na żywo dane z przemysłowych liczników energii elektrycznej i parametrów sieci, umożliwiając audyt energetyczny poszczególnych linii.",
        },
        {
          title: "06 // Magazyn Techniczny & Automatyzacja Pobierania Części",
          body: "Opracowałem dedykowane oprogramowanie magazynu technicznego dla działu Utrzymania Ruchu (UR). Zautomatyzowano ewidencję indeksów materiałowych, stany minimalne części zamiennych, serwomotorów, elektrozaworów i czujników oraz procedurę ich szybkiego pobierania podczas przezbrojeń, skracając czas poszukiwania komponentów o 25%.",
        },
      ],
    },
    "wfm-industrial-mes": {
      index: "03",
      type: "Przemysłowy MES & Telemetria Hali",
      period: "Platforma Automatyzacji Przemysłowej",
      role: "Główny Architekt Full-Stack",
      scope: "Python FastAPI, Integracja SCADA/MES, Telemetria OPC UA & MQTT, React 19 Canvas, Raspberry Pi Edge",
      outcome: "Automatyczny dispatch maszyn i telemetria hali z czasem realizacji wysyłki poniżej 12 godzin.",
      artLabel: "Telemetria MES i Dispatching",
      sections: [
        {
          title: "01 // Architektura Systemu Realizacji Produkcji (MES)",
          body: "Opracowałem kompleksową platformę przemysłową klasy MES, łączącą strumienie zamówień z systemów ERP bezpośrednio z parkiem maszynowym CNC, stanowiskami montażowymi i dyspozytornią zmianową. System automatyzuje kolejkowanie zleceń, trasowanie operacji oraz śledzenie statusów wykonania na hali produkcyjnej.",
        },
        {
          title: "02 // Kolejkowanie Maszyn & Wąskie Gardła Dyspozytorni",
          body: "Przy intensywnym napływie zleceń warsztaty produkcyjne borykają się z zatorami na obróbce wstępnej i wycinarkach CNC. Tradycyjny obieg papierowy nie dawał wglądu w realne obciążenie wrzecion, zużycie narzędzi i postęp partii, co prowadziło do opóźnień w wysyłce i przestojów pracowników.",
        },
        {
          title: "03 // Silnik Asynchroniczny Python FastAPI & Baza Danych",
          body: "Zbudowałem asynchroniczny backend w Python FastAPI oparty o architekturę nieblokującą z bazą PostgreSQL i rozszerzeniem TimescaleDB dla telemetrii czasowej. Silnik przetwarza równoległe aktualizacje stanów maszyn przez WebSocket, dynamicznie przelicza priorytety zleceń i przypisuje partie do wolnych maszyn na podstawie gotowości narzędzi i surowca.",
        },
        {
          title: "04 // Cyfrowy Bliźniak Hali w 60 FPS na React 19 Canvas",
          body: "Zaprojektowałem interaktywnego cyfrowego bliźniaka 2D hali produkcyjnej w React 19 przy użyciu natywnego API HTML5 Canvas. Interfejs renderuje rzut hali ze stałą płynnością 60 FPS, prezentując na żywo obroty wrzecion maszyn, telemetrię temperatur, lokalizację partii WIP oraz statusy operatorów bez obciążania drzewa DOM.",
        },
        {
          title: "05 // Ciągłość Pracy Bramek Edge & Standard Zero Punch Loss",
          body: "W warunkach przemysłowych przerwy w łączności sieciowej są nieuniknione. Zaimplementowałem buforowanie brzegowe na minikomputerach Raspberry Pi z transakcyjną bazą SQLite offline. Zdarzenia operatorów, odbicia kart i telemetria są rejestrowane lokalnie i synchronizowane bezkolizyjnie po powrocie łącza, gwarantując 100% standard Zero Punch Loss.",
        },
        {
          title: "06 // Zweryfikowane Metryki SLA & Cykl Realizacji Zleceń",
          body: "Wdrożenie platformy MES skróciło całkowity cykl od złożenia zamówienia do zapakowania paczki z 36 do poniżej 12 godzin, umożliwiając realizację wysyłek tego samego dnia (Same-Day SLA). Zoptymalizowano wykorzystanie obrabiarek, a liczba braków produkcyjnych spadła dzięki wczesnym alertom zużycia frezów.",
        },
      ],
    },
    "embedded-mesh-iot": {
      index: "04",
      type: "Rozproszony Mesh Wbudowany & Edge IoT",
      period: "R&D Systemów Wbudowanych",
      role: "Inżynier Systemów Wbudowanych",
      scope: "ESP32-C6, PlatformIO, Protokół ESP-NOW, RS485, Wiegand, FreeRTOS",
      outcome: "Dostarczanie pakietów poniżej 10 ms i dostępność ≥ 99.2% w warunkach przemysłowych bez routera.",
      artLabel: "Sieć Kratowa ESP-NOW",
      sections: [
        {
          title: "01 // Warunki Przemysłowe RF & Zawodność Tradycyjnego Wi-Fi",
          body: "Hale fabryczne są środowiskiem wybitnie niesprzyjającym łączności bezprzewodowej: grube ściany ze stali i żelbetu, gęsta zabudowa maszyn, zakłócenia elektromagnetyczne (EMI) od falowników i silników dużej mocy oraz ruchome przeszkody metalowe. Tradycyjne routery Wi-Fi cechują się wysokim gubieniem pakietów, dużym jitterem (50–250 ms) i martwymi strefami.",
        },
        {
          title: "02 // Bezrouterowa Architektura Mesh P2P na ESP32-C6 (RISC-V)",
          body: "Zaprojektowałem autonomiczną, zdecentralizowaną sieć kratową peer-to-peer (P2P) opartą na 32-bitowych mikrokontrolerach ESP32-C6 (rdzeń RISC-V 160 MHz z radiem Wi-Fi 6 i IEEE 802.15.4). Węzły komunikują się bezpośrednio ze sobą, eliminując potrzebę instalowania zewnętrznych punktów dostępowych, routerów czy kart SIM.",
        },
        {
          title: "03 // Protokół ESP-NOW Warstwy 2 & Dynamiczny Routing",
          body: "Transmisję oparto na bezpołączeniowym protokole ESP-NOW wykorzystującym ramki Vendor-Specific Action w Warstwie 2 (MAC). Eliminacja handshake'u TCP, kojarzenia z SSID i przydzielania IP przez DHCP pozwoliła osiągnąć deterministyczny czas dostarczenia pakietu poniżej 10 milisekund z dynamicznym omijaniem przeszkód.",
        },
        {
          title: "04 // Mostkowanie Magistrali RS-485 & Protokołu Wiegand",
          body: "Każdy węzeł sprzętowy pełni rolę mostu obiektowego: integruje magistralę RS-485 do odpytywania sterowników maszyn w Modbus RTU oraz dekoder impulsowego protokołu Wiegand 26/34-bit dla czytników kontroli dostępu RFID, zabezpieczone transilami TVS i optoizolacją galwaniczną.",
        },
        {
          title: "05 // Przemysłowa Bramka Raspberry Pi z Read-Only Rootfs",
          body: "Do integracji sieci mesh z bazami nadrzędnymi wdrożyłem przemysłową bramkę Raspberry Pi z utwardzonym systemem Linux. Zastosowanie partycji Read-Only Rootfs (overlayfs) oraz sprzętowego watchdoga całkowicie wyeliminowało ryzyko uszkodzenia karty pamięci przy nagłych odcięciach zasilania na hali.",
        },
        {
          title: "06 // Benchmark Samonaprawy (6.4ms) & Dostępność 99.2%+",
          body: "Odporność sieci potwierdzono testami stanowiskowymi: odcięcie węzła pośredniczącego podczas ciągłej transmisji 100 pakietów/s wywołuje automatyczne wykrycie nowej trasy przez sąsiednie węzły w zaledwie 6.4 milisekundy bez utraty ani jednej ramki danych, gwarantując dostępność telemetrii na poziomie ≥99.2%.",
        },
      ],
    },
  },
};
