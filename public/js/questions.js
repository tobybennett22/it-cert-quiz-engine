export const TRACK_META = {
  all: { label: 'All Tracks', shortLabel: 'Mixed' },
  'a-plus': { label: 'CompTIA A+', shortLabel: 'A+' },
  'network-plus': { label: 'CompTIA Network+', shortLabel: 'Network+' },
  'az-900': { label: 'Azure Fundamentals', shortLabel: 'AZ-900' },
  custom: { label: 'Custom Exam', shortLabel: 'Custom' }
};

export const QUESTION_BANK = [
  // ==================== COMPTIA A+ (15) ====================
  {
    id: 'ap-01',
    track: 'a-plus',
    domain: 'Hardware & Storage',
    difficulty: 'Core',
    question: 'A workstation uses an M.2 NVMe SSD connected via PCIe 4.0 x4. Which bottleneck would prevent it from reaching rated sequential speeds if installed in an older M.2 slot?',
    options: [
      'The M.2 slot is wired only for SATA III (6 Gbps)',
      'The power supply lacks a 15-pin SATA power connector',
      'NVMe drives require ECC memory to enable DMA transfers',
      'The UEFI firmware has Secure Boot enabled'
    ],
    correctIndex: 0,
    explanation: 'M.2 is a form factor that supports both SATA and PCIe/NVMe buses. If an M.2 slot is wired only for SATA III (max ~600 MB/s), an NVMe drive either will not be detected or will be constrained to SATA bus speeds. M.2 draws power directly from the slot, does not require ECC RAM, and works normally with Secure Boot.'
  },
  {
    id: 'ap-02',
    track: 'a-plus',
    domain: 'BIOS / UEFI & Boot',
    difficulty: 'Intermediate',
    question: 'After replacing a failed CMOS battery on a desktop motherboard, the system clock resets and the OS fails to boot with an "Inaccessible Boot Device" error. What is the most likely cause?',
    options: [
      'The BIOS/UEFI storage controller mode reverted from AHCI/RAID to a different default',
      'The CPU microcode was erased when the battery was removed',
      'TPM 2.0 permanently locked the NVMe drive',
      'The RAM XMP profile reset, corrupting the GPT partition table'
    ],
    correctIndex: 0,
    explanation: 'Removing or losing CMOS battery power resets volatile BIOS/UEFI settings to factory defaults. If the OS was installed with the SATA/NVMe controller set to AHCI or RAID (Intel RST) and the reset changed it, Windows will fail to load the matching storage driver at boot. Restoring the original controller mode resolves the issue.'
  },
  {
    id: 'ap-03',
    track: 'a-plus',
    domain: 'Troubleshooting Methodology',
    difficulty: 'Core',
    question: 'According to the CompTIA A+ 6-step troubleshooting methodology, what should a technician do IMMEDIATELY after establishing a theory of probable cause?',
    options: [
      'Test the theory to determine the cause',
      'Establish a plan of action to resolve the problem',
      'Verify full system functionality',
      'Document findings, actions, and outcomes'
    ],
    correctIndex: 0,
    explanation: 'The CompTIA 6-step methodology is: (1) Identify the problem, (2) Establish a theory of probable cause, (3) Test the theory to determine the cause, (4) Establish a plan of action and implement the solution, (5) Verify full system functionality, and (6) Document findings, actions, and outcomes.'
  },
  {
    id: 'ap-04',
    track: 'a-plus',
    domain: 'Windows Command Line',
    difficulty: 'Intermediate',
    question: 'A Windows 11 workstation experiences random application crashes after an abrupt power loss. Which command scans and repairs corrupted protected Windows system files?',
    options: [
      'sfc /scannow',
      'ipconfig /flushdns',
      'gpupdate /force',
      'netstat -ano'
    ],
    correctIndex: 0,
    explanation: 'System File Checker (sfc /scannow) scans all protected system files and replaces corrupted versions with cached copies. ipconfig /flushdns clears the DNS resolver cache, gpupdate /force refreshes Group Policy, and netstat -ano displays active network connections and PIDs.'
  },
  {
    id: 'ap-05',
    track: 'a-plus',
    domain: 'RAID & Redundancy',
    difficulty: 'Intermediate',
    question: 'A small video-editing server has four 4 TB drives and needs fault tolerance against a single drive failure while maximizing usable capacity. Which RAID level is best?',
    options: [
      'RAID 5',
      'RAID 0',
      'RAID 1',
      'RAID 10'
    ],
    correctIndex: 0,
    explanation: 'RAID 5 uses striping with distributed parity across at least 3 drives, surviving 1 drive failure and yielding (N - 1) x capacity = 12 TB usable here. RAID 0 has zero fault tolerance, RAID 1 mirrors pairs (50% capacity), and RAID 10 also yields 50% capacity (8 TB) with 4 drives.'
  },
  {
    id: 'ap-06',
    track: 'a-plus',
    domain: 'Hardware & Displays',
    difficulty: 'Core',
    question: 'A technician connects a 4K 144Hz monitor using an older HDMI 1.4 cable and notices the refresh rate is capped at 30Hz. Which cable/interface upgrade supports 4K at 144Hz natively?',
    options: [
      'DisplayPort 1.4 (with DSC) or HDMI 2.1',
      'DVI-D Single Link',
      'VGA (DB-15)',
      'USB 2.0 Type-B'
    ],
    correctIndex: 0,
    explanation: 'HDMI 1.4 tops out at 4K@30Hz due to bandwidth limits (~10.2 Gbps). DisplayPort 1.4 (with Display Stream Compression) and HDMI 2.1 (48 Gbps) provide sufficient bandwidth for 4K at 120Hz–144Hz. DVI-D Single Link maxes out around 1920x1200@60Hz, and VGA is analog.'
  },
  {
    id: 'ap-07',
    track: 'a-plus',
    domain: 'Linux & macOS',
    difficulty: 'Intermediate',
    question: 'On a Linux host, a technician needs to make a deployment script executable by the owner only while keeping read/write for the owner and read-only for group/others. Which command achieves this?',
    options: [
      'chmod 744 deploy.sh',
      'chmod 644 deploy.sh',
      'chown 744 deploy.sh',
      'chmod 777 deploy.sh'
    ],
    correctIndex: 0,
    explanation: 'In octal permissions, Read=4, Write=2, Execute=1. Owner rwx = 4+2+1 = 7; Group r-- = 4; Others r-- = 4, giving chmod 744. 644 lacks execute permission, 777 grants full access to everyone, and chown changes file ownership rather than permissions.'
  },
  {
    id: 'ap-08',
    track: 'a-plus',
    domain: 'Virtualization',
    difficulty: 'Core',
    question: 'Which hypervisor type runs directly on bare-metal server hardware without requiring a host operating system underneath?',
    options: [
      'Type 1 hypervisor',
      'Type 2 hypervisor',
      'Container runtime',
      'Paravirtualized guest'
    ],
    correctIndex: 0,
    explanation: 'A Type 1 (bare-metal) hypervisor (such as VMware ESXi, Microsoft Hyper-V bare-metal, or KVM/Xen) installs directly on physical hardware for maximum efficiency. Type 2 hypervisors (like VirtualBox or VMware Workstation) run as applications on top of a host OS.'
  },
  {
    id: 'ap-09',
    track: 'a-plus',
    domain: 'Security & Malware',
    difficulty: 'Intermediate',
    question: 'A user reports that their browser homepage was hijacked and fake antivirus popups appear even offline. After booting into Safe Mode, what is the NEXT best step in malware removal?',
    options: [
      'Run a full scan with updated anti-malware definitions and quarantine/remove threats',
      'Re-enable System Restore immediately before scanning',
      'Disable Windows Defender Firewall to speed up removal',
      'Format the EFI partition using diskpart'
    ],
    correctIndex: 0,
    explanation: 'After quarantining an infected machine and booting into Safe Mode (or WinRE), you should update malware definitions (if safely possible) and run a full scan to remove the malware. System Restore should be disabled/purged if infected, not re-enabled beforehand.'
  },
  {
    id: 'ap-10',
    track: 'a-plus',
    domain: 'Mobile Devices',
    difficulty: 'Core',
    question: 'A corporate tablet battery is swelling and pushing the screen slightly away from the chassis. What should the technician do FIRST?',
    options: [
      'Power off the device, avoid puncturing the battery, and follow hazardous disposal procedures',
      'Press the screen back down and clamp it overnight',
      'Run a full discharge-recharge calibration cycle',
      'Connect a higher-wattage USB-C PD charger to stabilize voltage'
    ],
    correctIndex: 0,
    explanation: 'A swollen lithium-ion battery poses a severe fire and chemical hazard. Never apply pressure, puncture, or continue charging/discharging it. Power down safely, isolate in a fire-safe container, and dispose of it according to e-waste regulations.'
  },
  {
    id: 'ap-11',
    track: 'a-plus',
    domain: 'Printers & Peripherals',
    difficulty: 'Intermediate',
    question: 'A laser printer outputs pages with faint, repeating ghost images of the previous page every few inches. Which component is most likely failing?',
    options: [
      'Imaging drum (or fuser assembly depending on cleaning blade)',
      'Paper pickup roller',
      'Duplexer gear train',
      'Transfer belt tensioner'
    ],
    correctIndex: 0,
    explanation: 'Ghosting (repeating faint images at regular intervals matching the drum circumference) typically indicates a worn imaging drum or drum cleaning blade, or occasionally a fuser roller that is not cleaning residual toner properly. Pickup rollers cause paper jams or skewing.'
  },
  {
    id: 'ap-12',
    track: 'a-plus',
    domain: 'Power & Cooling',
    difficulty: 'Core',
    question: 'A gaming PC abruptly powers off under heavy GPU load, then refuses to turn back on for 30 seconds. A PSU tester shows normal +12V idle rails. What is the most likely issue?',
    options: [
      'Over-current or thermal protection tripping on an under-wattage/failing PSU',
      'An unplugged front-panel HDD LED header',
      'SATA cable impedance mismatch',
      'Monitor EDID handshake failure'
    ],
    correctIndex: 0,
    explanation: 'Sudden power-offs under heavy load followed by a brief lockout period are classic symptoms of a PSU tripping Over-Current Protection (OCP), Over-Power Protection (OPP), or Over-Temperature Protection (OTP). Idle PSU testers do not simulate full transient load.'
  },
  {
    id: 'ap-13',
    track: 'a-plus',
    domain: 'Security & Authentication',
    difficulty: 'Core',
    question: 'Which security control ensures that a user must provide both a smart card and a PIN before signing into a corporate laptop?',
    options: [
      'Multi-Factor Authentication (MFA)',
      'Single Sign-On (SSO)',
      'Discretionary Access Control (DAC)',
      'Port Security'
    ],
    correctIndex: 0,
    explanation: 'A smart card (something you have) combined with a PIN (something you know) satisfies two distinct authentication factors, which is Multi-Factor Authentication (MFA). SSO allows one login across multiple apps, while DAC governs file/object permissions.'
  },
  {
    id: 'ap-14',
    track: 'a-plus',
    domain: 'Windows Administration',
    difficulty: 'Intermediate',
    question: 'A technician needs to inspect recent application crash logs and critical kernel errors on a Windows machine. Which built-in utility provides this?',
    options: [
      'Event Viewer (eventvwr.msc)',
      'Device Manager (devmgmt.msc)',
      'Disk Management (diskmgmt.msc)',
      'Component Services (dcomcnfg)'
    ],
    correctIndex: 0,
    explanation: 'Event Viewer (eventvwr.msc) stores System, Application, and Security logs, including Kernel-Power errors and application crash events. Device Manager handles hardware drivers, and Disk Management manages partitions and volumes.'
  },
  {
    id: 'ap-15',
    track: 'a-plus',
    domain: 'Cloud & SOHO Networking',
    difficulty: 'Core',
    question: 'A user connects to a SOHO Wi-Fi router and receives an IP address of 169.254.42.19. What does this indicate?',
    options: [
      'The client failed to reach a DHCP server and assigned itself an APIPA address',
      'The router is using IPv6 Stateless Address Autoconfiguration',
      'The ISP assigned a public static IP address',
      'DNS resolution is failing on port 53'
    ],
    correctIndex: 0,
    explanation: 'Addresses in the 169.254.0.0/16 range are Automatic Private IP Addressing (APIPA) link-local addresses. A Windows/macOS client assigns one when it cannot obtain a lease from a DHCP server.'
  },

  // ==================== COMPTIA NETWORK+ (15) ====================
  {
    id: 'np-01',
    track: 'network-plus',
    domain: 'OSI Model',
    difficulty: 'Core',
    question: 'At which OSI layer do standard Ethernet switches make forwarding decisions using MAC address tables?',
    options: [
      'Layer 2 (Data Link)',
      'Layer 1 (Physical)',
      'Layer 3 (Network)',
      'Layer 4 (Transport)'
    ],
    correctIndex: 0,
    explanation: 'Layer 2 switches inspect destination MAC addresses in Ethernet frames and forward them based on their MAC address (CAM) table. Hubs operate at Layer 1, routers operate at Layer 3 using IP addresses, and TCP/UDP ports live at Layer 4.'
  },
  {
    id: 'np-02',
    track: 'network-plus',
    domain: 'Ports & Protocols',
    difficulty: 'Core',
    question: 'Which port and protocol combination is used by default for secure remote terminal administration via SSH?',
    options: [
      'TCP 22',
      'TCP 23',
      'UDP 161',
      'TCP 3389'
    ],
    correctIndex: 0,
    explanation: 'SSH uses TCP port 22 for encrypted remote shell access. TCP 23 is unencrypted Telnet, UDP 161 is SNMP polling, and TCP 3389 is Microsoft Remote Desktop Protocol (RDP).'
  },
  {
    id: 'np-03',
    track: 'network-plus',
    domain: 'IP Addressing & Subnetting',
    difficulty: 'Intermediate',
    question: 'How many usable host IPv4 addresses are available in a /26 subnet?',
    options: [
      '62',
      '64',
      '30',
      '126'
    ],
    correctIndex: 0,
    explanation: 'A /26 mask leaves 32 - 26 = 6 host bits. Total addresses = 2^6 = 64. Subtracting 2 reserved addresses (network ID and broadcast address) leaves 62 usable host addresses. (/27 = 30 usable, /25 = 126 usable.)'
  },
  {
    id: 'np-04',
    track: 'network-plus',
    domain: 'DHCP & DORA',
    difficulty: 'Core',
    question: 'What is the correct sequence of messages in a standard IPv4 DHCP lease acquisition (DORA)?',
    options: [
      'Discover, Offer, Request, Acknowledge',
      'Discover, Acknowledge, Request, Offer',
      'Detect, Offer, Renew, Accept',
      'Request, Offer, Discover, Acknowledge'
    ],
    correctIndex: 0,
    explanation: 'DHCPv4 follows DORA: Client broadcasts DHCPDiscover, server replies with DHCPOffer, client broadcasts DHCPRequest to accept a specific offer, and the server confirms with DHCPAck.'
  },
  {
    id: 'np-05',
    track: 'network-plus',
    domain: 'Switching & VLANs',
    difficulty: 'Intermediate',
    question: 'Which IEEE standard inserts a 4-byte tag into Ethernet frames to carry multiple VLANs across a trunk link between two switches?',
    options: [
      'IEEE 802.1Q',
      'IEEE 802.11ax',
      'IEEE 802.3af',
      'IEEE 802.1X'
    ],
    correctIndex: 0,
    explanation: 'IEEE 802.1Q defines VLAN tagging on Ethernet trunk links. 802.11ax is Wi-Fi 6, 802.3af is Power over Ethernet (PoE), and 802.1X is port-based network access control (NAC).'
  },
  {
    id: 'np-06',
    track: 'network-plus',
    domain: 'DNS Records',
    difficulty: 'Core',
    question: 'Which DNS record type maps a domain name directly to an IPv6 address?',
    options: [
      'AAAA',
      'A',
      'CNAME',
      'PTR'
    ],
    correctIndex: 0,
    explanation: 'An AAAA ("quad-A") record maps a hostname to a 128-bit IPv6 address. An A record maps to a 32-bit IPv4 address, CNAME creates an alias to another hostname, and PTR performs reverse DNS lookups (IP to hostname).'
  },
  {
    id: 'np-07',
    track: 'network-plus',
    domain: 'Routing Protocols',
    difficulty: 'Intermediate',
    question: 'Which dynamic routing protocol is a link-state Interior Gateway Protocol (IGP) that uses cost (based on bandwidth) as its metric and runs Dijkstra’s SPF algorithm?',
    options: [
      'OSPF',
      'BGP',
      'RIPv2',
      'EIGRP'
    ],
    correctIndex: 0,
    explanation: 'OSPF (Open Shortest Path First) is a link-state IGP using Dijkstra’s Shortest Path First algorithm and bandwidth-based cost. BGP is an Exterior Gateway Protocol (path-vector), RIPv2 is distance-vector (hop count), and EIGRP is an advanced distance-vector protocol.'
  },
  {
    id: 'np-08',
    track: 'network-plus',
    domain: 'Network Troubleshooting',
    difficulty: 'Intermediate',
    question: 'A user can ping 8.8.8.8 successfully, but browsing to https://example.com fails with "Server IP address could not be found." Which command should you run next to diagnose the issue?',
    options: [
      'nslookup example.com',
      'arp -a',
      'route print',
      'nbstat -c'
    ],
    correctIndex: 0,
    explanation: 'Successful IP connectivity (ping 8.8.8.8) combined with hostname resolution failure points directly to DNS. Running nslookup (or dig) tests whether the configured DNS server can resolve hostnames.'
  },
  {
    id: 'np-09',
    track: 'network-plus',
    domain: 'Network Security',
    difficulty: 'Intermediate',
    question: 'A network administrator wants to prevent unauthorized switches from taking over the Spanning Tree Protocol (STP) root bridge role on access ports. Which feature should be enabled?',
    options: [
      'BPDU Guard',
      'DHCP Snooping',
      'Port Mirroring (SPAN)',
      'NAT Overload (PAT)'
    ],
    correctIndex: 0,
    explanation: 'BPDU Guard disables (err-disables) an access port if it receives a Bridge Protocol Data Unit (BPDU), protecting the STP topology from rogue switches. DHCP Snooping blocks rogue DHCP servers.'
  },
  {
    id: 'np-10',
    track: 'network-plus',
    domain: 'Wireless Standards',
    difficulty: 'Core',
    question: 'Which frequency bands are supported by Wi-Fi 6E (802.11ax extended)?',
    options: [
      '2.4 GHz, 5 GHz, and 6 GHz',
      '2.4 GHz and 5 GHz only',
      '900 MHz and 2.4 GHz',
      '5 GHz and 60 GHz only'
    ],
    correctIndex: 0,
    explanation: 'Wi-Fi 6 operates on 2.4 GHz and 5 GHz, while Wi-Fi 6E extends 802.11ax into the cleaner, wider 6 GHz spectrum, reducing congestion and enabling more 160 MHz channels.'
  },
  {
    id: 'np-11',
    track: 'network-plus',
    domain: 'Transport Layer',
    difficulty: 'Core',
    question: 'Which TCP flag is set on the very first packet sent by a client to initiate a three-way handshake?',
    options: [
      'SYN',
      'ACK',
      'FIN',
      'RST'
    ],
    correctIndex: 0,
    explanation: 'The TCP three-way handshake begins with the client sending a SYN (Synchronize) packet, followed by SYN-ACK from the server, and finally ACK from the client. FIN gracefully closes a connection, and RST abruptly resets it.'
  },
  {
    id: 'np-12',
    track: 'network-plus',
    domain: 'Cabling & Physical Layer',
    difficulty: 'Intermediate',
    question: 'You need to run a 10 Gbps Ethernet link 400 meters between two campus buildings without repeaters. Which medium should you select?',
    options: [
      'Single-mode fiber (SMF) or OM3/OM4 multimode fiber (check distance: SMF guarantees 400m+)',
      'Cat 5e UTP copper',
      'Cat 6A UTP copper',
      'RG-6 Coaxial'
    ],
    correctIndex: 0,
    explanation: 'Copper twisted-pair Ethernet (Cat 5e/6/6A) has a maximum channel length of 100 meters. Single-mode fiber easily supports 10 Gbps over kilometers (and OM4 multimode supports up to 400m at 10G), making fiber the only viable choice.'
  },
  {
    id: 'np-13',
    track: 'network-plus',
    domain: 'Network Services',
    difficulty: 'Core',
    question: 'Which protocol synchronizes system clocks across routers, switches, and servers to ensure accurate log correlation?',
    options: [
      'NTP (UDP 123)',
      'SNMP (UDP 161)',
      'Syslog (UDP 514)',
      'LDAP (TCP 389)'
    ],
    correctIndex: 0,
    explanation: 'Network Time Protocol (NTP, UDP 123) keeps device clocks synchronized across a network, which is critical for Kerberos authentication and correlating Syslog entries. Syslog sends log messages, SNMP monitors devices, and LDAP queries directories.'
  },
  {
    id: 'np-14',
    track: 'network-plus',
    domain: 'WAN & VPNs',
    difficulty: 'Intermediate',
    question: 'In an IPsec site-to-site VPN, which protocol provides both encryption (confidentiality) and integrity for the payload?',
    options: [
      'ESP (Encapsulating Security Payload)',
      'AH (Authentication Header)',
      'GRE (Generic Routing Encapsulation)',
      'L2TP (Layer 2 Tunneling Protocol)'
    ],
    correctIndex: 0,
    explanation: 'IPsec ESP (IP protocol 50) provides encryption, data origin authentication, and integrity. Authentication Header (AH, protocol 51) provides integrity and authentication without encryption. GRE and L2TP do not encrypt payloads on their own.'
  },
  {
    id: 'np-15',
    track: 'network-plus',
    domain: 'Network Diagnostics',
    difficulty: 'Core',
    question: 'Which command-line tool uses incrementing IP TTL (Time-to-Live) values to map each Layer 3 router hop along a path to a destination?',
    options: [
      'traceroute / tracert',
      'netstat',
      'arp',
      'whois'
    ],
    correctIndex: 0,
    explanation: 'traceroute (Linux/macOS) and tracert (Windows) send packets starting with TTL=1 and increment TTL by 1 each step, recording ICMP Time Exceeded replies from each router hop along the path.'
  },

  // ==================== AZURE FUNDAMENTALS AZ-900 (15) ====================
  {
    id: 'az-01',
    track: 'az-900',
    domain: 'Cloud Concepts',
    difficulty: 'Core',
    question: 'Under the Microsoft Azure Shared Responsibility Model, which responsibility ALWAYS remains with the customer regardless of whether IaaS, PaaS, or SaaS is used?',
    options: [
      'Information and data, devices, and accounts/identities',
      'Physical datacenter security and cabling',
      'Hypervisor patching and host OS updates',
      'Physical network switching hardware'
    ],
    correctIndex: 0,
    explanation: 'Across all cloud service models (IaaS, PaaS, SaaS), the customer is always responsible for their data, endpoints/devices, and user accounts/identities. Physical security and underlying hosts are managed by Microsoft.'
  },
  {
    id: 'az-02',
    track: 'az-900',
    domain: 'Cloud Service Models',
    difficulty: 'Core',
    question: 'A development team wants to deploy a web API without managing virtual machines, OS patching, or web server middleware. Which Azure service model fits best?',
    options: [
      'PaaS (Platform as a Service), such as Azure App Service',
      'IaaS (Infrastructure as a Service), such as Azure Virtual Machines',
      'On-premises bare-metal hosting',
      'SaaS (Software as a Service), such as Microsoft 365'
    ],
    correctIndex: 0,
    explanation: 'PaaS (like Azure App Service or Azure Functions) abstracts away the OS, runtime patching, and underlying servers so developers focus purely on application code and data. IaaS requires managing the guest OS.'
  },
  {
    id: 'az-03',
    track: 'az-900',
    domain: 'Cloud Economics',
    difficulty: 'Core',
    question: 'Moving from purchasing physical on-premises servers upfront to paying monthly for Azure consumption shifts IT spending from which model to which model?',
    options: [
      'CapEx (Capital Expenditure) to OpEx (Operational Expenditure)',
      'OpEx (Operational Expenditure) to CapEx (Capital Expenditure)',
      'Fixed depreciation to hardware leasing',
      'Dedicated host to cold storage'
    ],
    correctIndex: 0,
    explanation: 'Buying physical hardware upfront is Capital Expenditure (CapEx). Consuming cloud resources on a pay-as-you-go subscription basis is Operational Expenditure (OpEx), billed according to usage.'
  },
  {
    id: 'az-04',
    track: 'az-900',
    domain: 'Azure Core Architecture',
    difficulty: 'Core',
    question: 'How do Azure Availability Zones protect mission-critical applications against datacenter-level failures within a single Azure Region?',
    options: [
      'They are physically separate datacenters in the same region with independent power, cooling, and networking',
      'They are virtualized subnets inside the same server rack',
      'They replicate data asynchronously to another continent',
      'They automatically convert IaaS VMs into SaaS applications'
    ],
    correctIndex: 0,
    explanation: 'Availability Zones are physically separated datacenters within an Azure Region, each equipped with independent power, cooling, and networking. Deploying across multiple zones protects against single-datacenter outages.'
  },
  {
    id: 'az-05',
    track: 'az-900',
    domain: 'Azure Management Hierarchy',
    difficulty: 'Intermediate',
    question: 'In the Azure management hierarchy, what is the correct order from highest (broadest) scope to lowest scope?',
    options: [
      'Management Groups -> Subscriptions -> Resource Groups -> Resources',
      'Subscriptions -> Management Groups -> Resources -> Resource Groups',
      'Resource Groups -> Subscriptions -> Management Groups -> Resources',
      'Tenants -> Resource Groups -> Subscriptions -> Regions'
    ],
    correctIndex: 0,
    explanation: 'Azure’s four-level management hierarchy is: Management Groups (top) -> Subscriptions -> Resource Groups -> individual Resources (bottom). Policies and RBAC inherit downward.'
  },
  {
    id: 'az-06',
    track: 'az-900',
    domain: 'Azure Storage Tiers',
    difficulty: 'Intermediate',
    question: 'A compliance team must retain audit logs for 7 years. The data is rarely accessed, and retrieval latency of several hours is acceptable to minimize storage cost. Which Azure Blob access tier is most cost-effective?',
    options: [
      'Archive',
      'Hot',
      'Cool',
      'Premium'
    ],
    correctIndex: 0,
    explanation: 'The Archive tier offers the lowest storage cost for long-term retention (minimum 180 days) where data is offline and rehydration takes hours. Hot is for frequent access, Cool is for 30+ days, and Cold is for 90+ days.'
  },
  {
    id: 'az-07',
    track: 'az-900',
    domain: 'Azure Networking',
    difficulty: 'Intermediate',
    question: 'Which Azure resource acts as a stateful packet filter controlling inbound and outbound traffic to Azure Virtual Network (VNet) subnets or VM network interfaces?',
    options: [
      'Network Security Group (NSG)',
      'Azure Resource Lock',
      'Azure Policy',
      'Azure Key Vault'
    ],
    correctIndex: 0,
    explanation: 'A Network Security Group (NSG) contains security rules that allow or deny inbound/outbound network traffic based on 5-tuple (source IP, source port, destination IP, destination port, protocol) for subnets or NICs.'
  },
  {
    id: 'az-08',
    track: 'az-900',
    domain: 'Azure Identity & Access',
    difficulty: 'Core',
    question: 'Which Microsoft cloud identity service provides Single Sign-On (SSO), Multi-Factor Authentication (MFA), and Conditional Access for Azure?',
    options: [
      'Microsoft Entra ID (formerly Azure Active Directory)',
      'Azure Monitor',
      'Azure Blueprints',
      'Azure Bastion'
    ],
    correctIndex: 0,
    explanation: 'Microsoft Entra ID is Azure’s cloud-based identity and access management (IAM) service providing authentication, SSO, MFA, and Conditional Access. Azure Bastion provides secure RDP/SSH over TLS.'
  },
  {
    id: 'az-09',
    track: 'az-900',
    domain: 'Azure Governance',
    difficulty: 'Intermediate',
    question: 'An administrator wants to ensure that no one—not even an Owner—can accidentally delete a production Azure SQL Database. Which feature should be applied?',
    options: [
      'A CanNotDelete Resource Lock',
      'An Azure RBAC Reader role',
      'A ReadOnly Resource Lock',
      'Azure Cost Alerts'
    ],
    correctIndex: 0,
    explanation: 'A CanNotDelete (Delete) lock allows authorized users to read and modify a resource, but prevents deletion until the lock is explicitly removed. A ReadOnly lock would block normal database writes/configuration updates.'
  },
  {
    id: 'az-10',
    track: 'az-900',
    domain: 'Azure Governance',
    difficulty: 'Intermediate',
    question: 'Which Azure service enforces organizational standards—such as restricting VM deployments to approved regions or requiring specific resource tags—at scale?',
    options: [
      'Azure Policy',
      'Azure Advisor',
      'Azure Service Health',
      'Azure Traffic Manager'
    ],
    correctIndex: 0,
    explanation: 'Azure Policy evaluates resources against defined rules (e.g., allowed locations, required tags, allowed VM SKUs) and can deny non-compliant deployments or audit existing resources. Azure Advisor gives optimization recommendations.'
  },
  {
    id: 'az-11',
    track: 'az-900',
    domain: 'Azure Compute',
    difficulty: 'Core',
    question: 'Which Azure compute option automatically adjusts the number of identical VM instances up or down based on CPU demand or a schedule?',
    options: [
      'Azure Virtual Machine Scale Sets (VMSS)',
      'Azure Dedicated Host',
      'Azure Batch Account',
      'Azure Availability Set'
    ],
    correctIndex: 0,
    explanation: 'Virtual Machine Scale Sets (VMSS) let you create and manage a group of load-balanced, identical VMs that automatically scale out or in based on demand or schedules.'
  },
  {
    id: 'az-12',
    track: 'az-900',
    domain: 'Azure Compute',
    difficulty: 'Core',
    question: 'Which serverless Azure service executes event-driven code snippets on demand and bills only for execution time and memory consumed?',
    options: [
      'Azure Functions',
      'Azure Kubernetes Service (AKS)',
      'Azure Virtual Desktop',
      'Azure ExpressRoute'
    ],
    correctIndex: 0,
    explanation: 'Azure Functions is a serverless compute service ideal for event-driven workloads (HTTP triggers, queue messages, timers) with a consumption billing plan. AKS manages Kubernetes clusters.'
  },
  {
    id: 'az-13',
    track: 'az-900',
    domain: 'Azure Security',
    difficulty: 'Core',
    question: 'Which security principle assumes breach and requires verifying every access request explicitly, using least-privilege access and micro-segmentation?',
    options: [
      'Zero Trust',
      'Perimeter-only defense',
      'Security through obscurity',
      'Implicit trust'
    ],
    correctIndex: 0,
    explanation: 'The Zero Trust model is built on three principles: Verify explicitly, Use least-privilege access, and Assume breach—never trusting a request solely because it originates inside a corporate network.'
  },
  {
    id: 'az-14',
    track: 'az-900',
    domain: 'Azure Monitoring & Tools',
    difficulty: 'Core',
    question: 'Which Azure tool estimates the monthly cost of running a proposed architecture before deploying any resources?',
    options: [
      'Azure Pricing Calculator',
      'Azure Cost Management + Billing',
      'Total Cost of Ownership (TCO) Calculator',
      'Azure Monitor'
    ],
    correctIndex: 0,
    explanation: 'The Azure Pricing Calculator estimates expected monthly costs for specific Azure services before deployment. The TCO Calculator compares on-premises costs against migrating to Azure, and Cost Management tracks actual spend.'
  },
  {
    id: 'az-15',
    track: 'az-900',
    domain: 'Azure Networking',
    difficulty: 'Intermediate',
    question: 'A company needs a private, dedicated, high-throughput fiber connection from its on-premises datacenter to Microsoft Azure that bypasses the public internet. Which service provides this?',
    options: [
      'Azure ExpressRoute',
      'Azure VPN Gateway (Site-to-Site)',
      'Azure Content Delivery Network (CDN)',
      'Azure Load Balancer'
    ],
    correctIndex: 0,
    explanation: 'Azure ExpressRoute establishes a dedicated private connection between on-premises infrastructure and Azure via a connectivity provider, bypassing the public internet for lower latency and higher reliability than a Site-to-Site VPN.'
  }
];
