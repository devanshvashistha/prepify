import type { Difficulty } from "../src/generated/prisma/enums";

export const problems: [string, string, Difficulty][] = [
  ["Two Sum", "two-sum", "EASY"],
  ["Binary Search", "binary-search", "EASY"],
  ["Valid Anagram", "valid-anagram", "EASY"],
  ["Two Sum II", "two-sum-ii-input-array-is-sorted", "MEDIUM"],
  ["Longest Substring Without Repeating Characters", "longest-substring-without-repeating-characters", "MEDIUM"],
  ["Reverse Linked List", "reverse-linked-list", "EASY"],
  ["Valid Parentheses", "valid-parentheses", "EASY"],
  ["Maximum Depth of Binary Tree", "maximum-depth-of-binary-tree", "EASY"],
  ["Kth Largest Element in an Array", "kth-largest-element-in-an-array", "MEDIUM"],
  ["Number of Islands", "number-of-islands", "MEDIUM"],
  ["Jump Game", "jump-game", "MEDIUM"],
  ["Subsets", "subsets", "MEDIUM"],
  ["Climbing Stairs", "climbing-stairs", "EASY"],
  ["Trapping Rain Water", "trapping-rain-water", "HARD"],
];

type Topic = [key: string, title: string, prerequisite: string | null, subtopic: string, notes: string, question: string, answer: string];
type Course = {
  id: string; name: string; description: string;
  units: [title: string, topics: Topic[]][];
  readings: Record<string, [string, string]>;
};

// Additional LeetCode practice by topic. Use the problem slug as a stable key.
export const extraProblems: Record<string, [string, Difficulty][]> = {
  arrays: [["running-sum-of-1d-array", "EASY"], ["maximum-subarray", "MEDIUM"], ["rotate-array", "MEDIUM"], ["group-anagrams", "MEDIUM"]],
  search: [["search-insert-position", "EASY"], ["merge-sorted-array", "EASY"], ["search-in-rotated-sorted-array", "MEDIUM"], ["sort-colors", "MEDIUM"]],
  hash: [["contains-duplicate", "EASY"], ["isomorphic-strings", "EASY"], ["longest-consecutive-sequence", "MEDIUM"], ["subarray-sum-equals-k", "MEDIUM"]],
  pointers: [["valid-palindrome", "EASY"], ["move-zeroes", "EASY"], ["container-with-most-water", "MEDIUM"], ["3sum", "MEDIUM"]],
  window: [["maximum-average-subarray-i", "EASY"], ["minimum-size-subarray-sum", "MEDIUM"], ["permutation-in-string", "MEDIUM"], ["minimum-window-substring", "HARD"]],
  linked: [["linked-list-cycle", "EASY"], ["middle-of-the-linked-list", "EASY"], ["merge-two-sorted-lists", "EASY"], ["reorder-list", "MEDIUM"]],
  stack: [["implement-queue-using-stacks", "EASY"], ["min-stack", "MEDIUM"], ["daily-temperatures", "MEDIUM"], ["evaluate-reverse-polish-notation", "MEDIUM"]],
  trees: [["invert-binary-tree", "EASY"], ["same-tree", "EASY"], ["binary-tree-level-order-traversal", "MEDIUM"], ["validate-binary-search-tree", "MEDIUM"]],
  heap: [["last-stone-weight", "EASY"], ["top-k-frequent-elements", "MEDIUM"], ["k-closest-points-to-origin", "MEDIUM"], ["find-median-from-data-stream", "HARD"]],
  graphs: [["flood-fill", "EASY"], ["clone-graph", "MEDIUM"], ["course-schedule", "MEDIUM"], ["rotting-oranges", "MEDIUM"]],
  greedy: [["assign-cookies", "EASY"], ["lemonade-change", "EASY"], ["non-overlapping-intervals", "MEDIUM"], ["gas-station", "MEDIUM"]],
  backtrack: [["permutations", "MEDIUM"], ["combination-sum", "MEDIUM"], ["word-search", "MEDIUM"], ["n-queens", "HARD"]],
  dp: [["min-cost-climbing-stairs", "EASY"], ["house-robber", "MEDIUM"], ["coin-change", "MEDIUM"], ["longest-increasing-subsequence", "MEDIUM"]],
  advanced: [["product-of-array-except-self", "MEDIUM"], ["range-sum-query-mutable", "MEDIUM"], ["largest-rectangle-in-histogram", "HARD"], ["sliding-window-maximum", "HARD"]],
};

export const courses: Course[] = [
  {
    id: "dsa", name: "Data Structures and Algorithms",
    description: "Choose a structure, reason about its cost and practice on external problems.",
    readings: {},
    units: [
      ["Sequences and search", [
        ["arrays", "Arrays and strings", null, "Indexing and running totals",
          "An array stores elements in order. For repeated range sums, start a prefix array at zero and append the running total after each element. The sum from index i up to but excluding j is prefix[j] − prefix[i].",
          "For [3, 1, 4, 2], what is the sum over indices [1, 4)?", "The prefix array is [0, 3, 4, 8, 10]. Subtract 3 from 10 to get 7."],
        ["search", "Searching and sorting", "arrays", "Lower bound",
          "Sort the values before using binary search. Maintain a half-open interval [lo, hi). If the middle value is smaller than the target, discard it and everything to its left. Otherwise keep it as a possible answer by moving hi to mid.",
          "Where is the first value at least 4 in [1, 4, 4, 7]?", "Index 1. Moving hi left on equality preserves the first occurrence."],
        ["hash", "Hashing", "arrays", "Counting with a map",
          "A hash map groups values by key. Count each character in one pass, then look up its frequency in expected constant time. Collisions mean distinct keys may land in the same bucket, so equality still matters.",
          "Can two strings with the same set of letters have different counts?", "Yes. The strings aab and abb have the same distinct letters but different frequencies."],
        ["pointers", "Two pointers", "search", "Eliminating candidates",
          "For a sorted array, start at opposite ends. If the sum is too small, even the largest remaining partner cannot help the left value. Advance the left pointer. Reverse the argument for an excessive sum.",
          "Find a pair summing to 9 in [1, 2, 4, 7].", "1 + 7 is too small. Advance the left pointer to find 2 + 7."],
        ["window", "Sliding window", "hash", "Maintaining a valid interval",
          "Extend a window to the right and track character counts. When a duplicate appears, remove characters from the left until all counts are at most one. Each character enters and leaves at most once.",
          "What is the longest duplicate-free substring length in abba?", "2. After the second b arrives, remove both a and the first b before extending to ba."],
      ]],
      ["Linked and hierarchical structures", [
        ["linked", "Linked lists", null, "Reversing links",
          "Keep a previous node and a current node. Save the current successor before pointing the current node back to the previous one. Advance using the saved successor until the current node is empty.",
          "What happens if you overwrite next before saving it?", "You lose the forward route to the unprocessed suffix unless another reference exists."],
        ["stack", "Stacks and queues", "linked", "Choosing removal order",
          "A stack removes the most recent entry. A queue removes the oldest. For matching brackets, push opening symbols and check each closing symbol against the top of the stack.",
          "Why does ([)] fail?", "The closing parenthesis arrives while the square bracket is on top. The nesting order is invalid."],
        ["trees", "Trees and binary search trees", "stack", "In-order traversal",
          "Visit the left subtree, then the node, then the right subtree. A binary search tree with smaller keys on the left and larger keys on the right yields sorted keys. A skewed tree can still require linear search time.",
          "A root 5 has children 2 and 8. What is the in-order sequence?", "2, 5, 8. Visit the root between its subtrees."],
        ["heap", "Heaps and priority queues", "trees", "Keeping the largest k values",
          "Maintain a min-heap with at most k elements. Push each value and remove the minimum when the heap grows too large. After processing at least k items, its root is the kth largest value seen.",
          "With k = 2, what remains after 4, 9, 1, 6?", "6 and 9. The root 6 is the second largest."],
        ["graphs", "Graphs", "stack", "Breadth-first search",
          "Start with the source in a queue and mark it visited. Assign each unseen neighbor a distance one greater than its parent when enqueuing it. In an unweighted graph, the first visit gives the shortest edge count.",
          "Why mark a node when it enters the queue?", "Several parents can discover it before it is removed. Early marking prevents duplicate queue entries."],
      ]],
      ["Algorithm design", [
        ["greedy", "Greedy algorithms", "search", "Interval scheduling",
          "To maximize the number of compatible intervals, take the available interval that finishes earliest. Exchanging the first choice of an optimal schedule for this interval leaves at least as much time for everything else.",
          "With touching allowed, choose from [1,5], [2,3], [3,4].", "Take [2,3] and [3,4]. Choosing the earliest start would leave only one interval."],
        ["backtrack", "Backtracking", "trees", "Choose, explore, undo",
          "Build a partial solution one decision at a time. Explore valid extensions and restore shared state before visiting a sibling. Prune a branch only when no extension could satisfy the constraints.",
          "How many subsets can three distinct items produce?", "Eight. Each item has two independent branches, inclusion and exclusion."],
        ["dp", "Dynamic programming", "backtrack", "State and recurrence",
          "Choose a state that captures what future decisions need. For steps of size one or two, ways(n) is ways(n−1) + ways(n−2). Start with one way to stand still and one way to climb a single step.",
          "How many ways are there to climb four steps?", "Five. The counts from zero through four are 1, 1, 2, 3, 5."],
        ["advanced", "Advanced problem-solving patterns", "pointers", "Prefix and suffix bounds",
          "Precompute the tallest bar on each side of every index. The shorter boundary limits the water level. Subtract the current height and clamp negative contributions to zero. Two running maxima can replace the auxiliary arrays.",
          "How much water fits over [3, 0, 2] with unit widths?", "Two units. The right boundary limits the middle level to 2."],
      ]],
    ],
  },
  {
    id: "dbms", name: "Database Management Systems",
    description: "Model data, query relations and reason about transactions and indexing.",
    readings: { sql: ["PostgreSQL SQL tutorial", "https://www.postgresql.org/docs/current/tutorial.html"] },
    units: [
      ["Data modeling", [
        ["er", "ER model", null, "Cardinality", "An entity represents an identifiable thing. Relationships describe associations. In a many-to-many relationship, both sides can participate more than once. A junction table can store attributes of the association.", "Where should an enrollment date for a student and course live?", "On the enrollment relationship, because the date depends on both participants."],
        ["relations", "Relational model", "er", "Tuples and domains", "A relation consists of tuples sharing named attributes. Each attribute has a domain of permitted values. Row order has no meaning in the relational model, so request ordering explicitly in SQL.", "Can the first inserted row be assumed to appear first?", "No. Use ORDER BY with a tie-breaker for deterministic ordering."],
        ["keys", "Keys and constraints", "relations", "Candidate keys", "A candidate key uniquely identifies a tuple and contains no redundant attribute. One candidate becomes the primary key. A foreign key links values to a referenced key.", "If email is unique and required, is (email, name) a candidate key?", "No. Email alone suffices, so the pair is not minimal."],
        ["algebra", "Relational algebra", "relations", "Selection and projection", "Selection retains rows matching a predicate. Projection retains named columns. Under set semantics, projection removes duplicate tuples. SQL generally requires DISTINCT to obtain the same behavior.", "How would you obtain distinct departments of active students?", "Select active rows, then project the department attribute."],
      ]],
      ["Queries and schema design", [
        ["sql", "SQL", "algebra", "Grouping and filtering", "WHERE removes rows before grouping. GROUP BY forms groups and HAVING filters groups after aggregation. COUNT(column) counts non-null values, while COUNT(*) counts rows.", "Which clause retains groups with at least five rows?", "HAVING COUNT(*) >= 5."],
        ["joins", "Joins and subqueries", "sql", "Preserving unmatched rows", "A left join preserves unmatched left rows and fills right-side columns with nulls. A right-side filter in WHERE can remove these rows. An EXISTS subquery checks for a match without multiplying left rows.", "Where should a filter on active enrollments go to retain every student?", "In the join condition. A WHERE condition requiring an active enrollment excludes unmatched students."],
        ["fd", "Functional dependencies", "keys", "Attribute closure", "X determines Y when equal X values require equal Y values. To find closure, start with X, repeatedly add attributes implied by dependencies, and stop when the set no longer grows.", "Given A → B and B → C, what follows from A?", "A determines both B and C by transitivity."],
        ["normal", "Normalization", "fd", "Removing transitive dependencies", "If a student ID determines a department ID and that ID determines its name, repeating department names across students creates update anomalies. Store department names once and reference the department key.", "Why can a rename cause inconsistent rows?", "A partial update leaves two names for the same department. A separate department relation gives one place to change it."],
      ]],
      ["Storage and reliability", [
        ["transactions", "Transactions", "sql", "Atomic changes", "A transaction groups changes into one commit or rollback. For a transfer, debit and credit must both succeed. A constraint violation should lead the application to roll back the entire transfer.", "What if a debit succeeds and a credit fails before commit?", "Roll back the transaction so the debit is undone as well."],
        ["concurrency", "Concurrency control", "transactions", "Lost updates", "Two transactions can read the same initial value and write competing replacements. Atomic increments, locking reads or version checks can prevent one writer from silently overwriting another.", "Two writers read 5 and each stores 6. What went wrong?", "One increment was lost. Two serialized increments would produce 7."],
        ["index", "Indexing", "keys", "Composite index order", "A B-tree index keeps keys ordered. An index on (department, year) groups years within each department. Equality on the first column followed by a range on the second maps to a contiguous scan.", "Does a year alone identify one contiguous interval?", "Generally no. Matching years can appear in every department."],
        ["plans", "Query processing", "index", "Reading an execution plan", "The optimizer estimates the cost of alternative scans and joins using statistics. Compare estimated and actual row counts to find poor assumptions. Reading most rows may make a full scan cheaper than many lookups.", "Why might a useful index go unused?", "If a predicate matches most of the table, scattered row lookups can cost more than a scan."],
      ]],
    ],
  },
  {
    id: "os", name: "Operating Systems",
    description: "Trace how a system schedules work, shares memory and stores files.",
    readings: { processes: ["Operating Systems: Three Easy Pieces", "https://pages.cs.wisc.edu/~remzi/OSTEP/"] },
    units: [
      ["Execution and coordination", [
        ["processes", "Processes and threads", null, "Shared address spaces", "A process owns an address space and resources. Threads in one process share the heap but each has a stack, registers and execution position. A context switch saves and restores execution state.", "Can two threads see the same global counter?", "Yes. Access to mutable shared data needs coordination."],
        ["cpu", "CPU scheduling", "processes", "Round robin", "A runnable task gets up to one time quantum before returning to the back of the ready queue. Shorter slices improve responsiveness but increase switching overhead.", "A needs 5 units and B needs 2. With quantum 2 and A first, when does B finish?", "At time 4 if switching is free. A runs for two units, then B runs for two."],
        ["sync", "Process synchronization", "processes", "Critical sections", "A read, increment and write sequence can interleave with another sequence. A critical section keeps conflicting work mutually exclusive when every participant follows the same protocol.", "Can two increments produce only one increase?", "Yes. Both workers can read the old value before either writes."],
        ["mutex", "Semaphores and mutexes", "sync", "Ownership and permits", "A mutex has an owner responsible for unlocking it. A counting semaphore tracks permits. Waiting consumes an available permit and signaling returns one, which can coordinate different workers.", "How many permits model a pool with four identical printers?", "Start with four. Each job acquires one and returns it when done."],
        ["deadlock", "Deadlocks", "mutex", "Circular wait", "A deadlock can occur when tasks hold exclusive resources while waiting in a cycle for resources that cannot be forcibly reclaimed. Acquiring locks in a single total order prevents a cycle.", "Why does taking A before B everywhere help?", "A task holding B cannot then wait for A, breaking the reverse edge needed for the cycle."],
      ]],
      ["Memory and storage", [
        ["memory", "Memory management", "processes", "Fragmentation", "External fragmentation leaves free space split into holes. Internal fragmentation wastes space inside allocated blocks. Coalescing adjacent free blocks can reduce external fragmentation.", "Can separated holes of 3 KB and 4 KB fit a contiguous 6 KB request?", "No. Total free space is sufficient but neither hole is large enough."],
        ["pages", "Paging and segmentation", "memory", "Address translation", "Paging divides memory into fixed-size pages and frames. Translation changes the page number while preserving the offset. Segmentation instead describes variable-sized logical regions using a base and bounds.", "How many offset bits does a 4 KiB page need?", "12 bits, because 4096 bytes equals 2 to the power of 12."],
        ["virtual", "Virtual memory", "pages", "Demand paging", "A valid virtual page can be absent from RAM. On a page fault the OS checks the mapping, obtains a frame, fills it and updates translation state before retrying the instruction.", "Does every page fault mean invalid access?", "No. A valid page may simply need to be loaded."],
        ["files", "File systems", "memory", "Names and metadata", "In an inode-based file system a directory maps a name to an inode. Multiple hard links can refer to that inode. An open handle can keep file data alive after its final name is removed.", "Does removing one of two hard links free the contents?", "No. The remaining link still references the inode."],
        ["io", "I/O management", "processes", "Interrupts and polling", "Polling repeatedly checks a device for completion. Interrupts let the device notify the processor. With direct memory access, a controller transfers blocks between a device and memory after setup.", "Why avoid busy polling a slow device?", "It consumes processor time that could run other ready tasks."],
      ]],
    ],
  },
  {
    id: "cn", name: "Computer Networks",
    description: "Follow a request from the physical link to the application layer.",
    readings: { applications: ["MDN overview of HTTP", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview"] },
    units: [
      ["Links and routing", [
        ["layers", "Network models and layers", null, "Encapsulation", "Each layer adds information for its peer. A transport segment travels inside an IP packet, which travels inside a link frame. A router reconstructs the link frame for the next hop.", "Which layer handles forwarding between networks?", "The network layer uses IP addresses and a forwarding table."],
        ["physical", "Physical layer fundamentals", "layers", "Transmission and propagation", "Transmission delay is the packet size in bits divided by the bit rate. Propagation delay depends on the path length and signal speed. Increasing the bit rate changes the first delay.", "How long to serialize 8,000 bits at 1 Mbps?", "8 milliseconds, excluding propagation, processing and queuing."],
        ["link", "Data-link layer", "physical", "Frames and switching", "An Ethernet switch learns a source MAC address on its incoming port. It uses the destination MAC address to forward a known unicast frame or floods an unknown destination within the broadcast domain.", "Which address teaches a switch where a sender lives?", "The source MAC address paired with the ingress port."],
        ["subnets", "IP addressing and subnetting", "layers", "Prefix lengths", "In IPv4 a prefix of length p fixes p of the 32 address bits. The remaining bits yield 2^(32−p) addresses. A longer prefix describes a smaller block.", "How many addresses does a /26 contain?", "64 total addresses. A conventional broadcast subnet leaves 62 host addresses."],
        ["routing", "Routing", "subnets", "Longest prefix match", "A router compares the destination with its forwarding prefixes and selects the longest match. A default route has prefix length zero and is used when no more specific entry matches.", "Both /16 and /24 entries match. Which wins?", "The /24 entry, since it fixes more leading bits."],
      ]],
      ["Transport and applications", [
        ["transport", "TCP and UDP", "layers", "Streams and datagrams", "TCP exposes an ordered byte stream and handles retransmission. UDP preserves datagram boundaries and leaves delivery and ordering to the application. A TCP application must define its own message boundaries.", "Do two TCP writes guarantee two matching reads?", "No. The receiver can observe any grouping of the ordered bytes."],
        ["flow", "Congestion and flow control", "transport", "Two sending limits", "The receive window protects the receiving buffer. The congestion window limits pressure on the network path. Outstanding data is generally limited by the smaller window.", "If the receive window is 40 KB and congestion window 12 KB, which limits sending?", "The 12 KB congestion window is the tighter bound."],
        ["applications", "Application-layer protocols", "transport", "DNS and HTTP", "DNS resolves a host name to records such as IP addresses. HTTP defines request methods, headers and responses. Reusing a connection can reduce setup time across multiple requests.", "Does DNS resolve the path in a web address?", "No. DNS resolves the host. The HTTP request carries the path."],
        ["security", "Network security fundamentals", "applications", "Transport security", "TLS protects data in transit and normally authenticates the server using a certificate checked against the requested host. Authorization at the application still determines which records a signed-in user may read.", "Does HTTPS give every visitor permission to view private records?", "No. The application must separately verify identity and access rights."],
      ]],
    ],
  },
];
