window.PATHWISE_OFFLINE_CATALOG = {
  "concepts": [
    {
      "id": "arrays",
      "title": "Arrays & indexing",
      "level": "Beginner",
      "summary": "Store ordered values and access each one by its position.",
      "fundamentals": "An array is an ordered collection. In Python, a list is the usual choice. Indexing starts at 0, so the first item is nums[0] and the last is nums[len(nums) - 1]. An index must be within the valid range. Create a list of n ones with [1] * n.",
      "example": "nums = [4, 7, 2]\nnums[0]  # 4\nnums[2]  # 2\nresult = [1] * len(nums)  # [1, 1, 1]",
      "application": "Visit each position and write its answer into the corresponding position of a separate output list.",
      "practice": "For [8, 3, 5], what are the values at indexes 0 and 2? Create a list of three ones.",
      "resources": ["python", "structures"],
      "related": ["loops", "prefix", "suffix"],
      "problems": [238, 1480, 724]
    },
    {
      "id": "loops",
      "title": "Loops & accumulation",
      "level": "Beginner",
      "summary": "Walk through values while keeping a running result.",
      "fundamentals": "A loop repeats an operation for each item or index. An accumulator holds the result so far. For multiplication, start at 1: multiplying by 1 leaves the first value unchanged. Updating the accumulator after processing an index can exclude that index from the current result.",
      "example": "running = 1\nfor value in [2, 3, 4]:\n    running *= value\n# running is 24",
      "application": "Keep one running product while moving left to right, then another while moving right to left.",
      "practice": "Trace the accumulator after each value of [2, 0, 4]. Why does it stay zero?",
      "resources": ["python"],
      "related": ["arrays", "prefix", "suffix"],
      "problems": [238, 1480]
    },
    {
      "id": "brute-force",
      "title": "Brute-force thinking",
      "level": "Beginner",
      "summary": "Start with a straightforward correct solution before optimizing.",
      "fundamentals": "A brute-force solution tries the direct computation, even if it repeats work. For each output index i, scan every index j, multiply nums[j] when j != i, and store the result. Two loops over n items perform about n² checks, so the time complexity is O(n²).",
      "example": "nums = [2, 3, 4]\n# At index 0: 3 * 4 = 12\n# At index 1: 2 * 4 = 8\n# At index 2: 2 * 3 = 6",
      "application": "Use this approach as a correctness baseline. Notice that neighboring answers repeatedly multiply many of the same values.",
      "practice": "Trace the two loops for [1, 2, 3]. How many inner-loop checks occur?",
      "resources": ["big-o"],
      "related": ["loops", "correctness", "combine"],
      "problems": [238]
    },
    {
      "id": "prefix",
      "title": "Prefix products",
      "level": "Intermediate",
      "summary": "Reuse a running product of the values before each position.",
      "fundamentals": "A prefix is the part of a sequence before a position. An exclusive prefix product at i multiplies all values with index less than i. The empty prefix has product 1, the multiplicative identity. Compute all exclusive prefixes in one left-to-right pass.",
      "example": "nums     = [2, 3, 4, 5]\nprefixes = [1, 2, 6, 24]\n# prefixes[2] = 2 * 3 = 6",
      "application": "At each index, the prefix provides the contribution from every element to its left without repeating multiplication.",
      "practice": "Write the exclusive prefix products for [3, 0, 2].",
      "resources": ["prefix-video"],
      "related": ["loops", "suffix", "combine"],
      "problems": [238, 1480, 724]
    },
    {
      "id": "suffix",
      "title": "Suffix products",
      "level": "Intermediate",
      "summary": "Reuse a running product of the values after each position.",
      "fundamentals": "A suffix is the part after a position. An exclusive suffix product at i multiplies all values with index greater than i. The empty suffix has product 1. Scan right to left, using the current product before multiplying in the current element.",
      "example": "nums     = [2, 3, 4, 5]\nsuffixes = [60, 20, 5, 1]\n# suffixes[1] = 4 * 5 = 20",
      "application": "Combine the suffix at an index with its prefix; neither includes the current element.",
      "practice": "Write the exclusive suffix products for [3, 0, 2].",
      "resources": ["prefix-video"],
      "related": ["prefix", "combine", "space"],
      "problems": [238, 724]
    },
    {
      "id": "combine",
      "title": "Combine & analyze",
      "level": "Intermediate",
      "summary": "Combine independent left and right contributions.",
      "fundamentals": "Every position other than i is either to its left or to its right, never both. Multiply the exclusive prefix and exclusive suffix for i. Building the two sets of products takes linear passes, so the total time is O(n), rather than O(n²).",
      "example": "nums     = [2, 3, 4]\nleft     = [1, 2, 6]\nright    = [12, 4, 1]\nanswer   = [12, 8, 6]",
      "application": "This decomposition avoids division and naturally handles zero values.",
      "practice": "For [0, 2, 3], calculate both sides for index 0 and index 1.",
      "resources": ["prefix-video", "big-o"],
      "related": ["prefix", "suffix", "correctness"],
      "problems": [238, 724]
    },
    {
      "id": "space",
      "title": "Space optimization",
      "level": "Expert",
      "summary": "Reuse the output list instead of storing separate prefix and suffix lists.",
      "fundamentals": "Auxiliary space is memory used in addition to the input and required output. First write exclusive prefixes into the output. Then traverse backwards with a single suffix accumulator, multiplying each output entry by the current suffix before updating it.",
      "example": "result = [1, 2, 6]  # prefixes for [2, 3, 4]\n# reverse pass: suffix starts at 1\n# result becomes [12, 8, 6]",
      "application": "The two passes take O(n) time and O(1) auxiliary space, excluding the O(n) output list.",
      "practice": "Why must the suffix be multiplied into result[i] before including nums[i]?",
      "resources": ["big-o"],
      "related": ["prefix", "suffix", "correctness"],
      "problems": [238]
    },
    {
      "id": "edge-cases",
      "title": "Edge cases",
      "level": "Expert",
      "summary": "Test boundaries and values that challenge your assumptions.",
      "fundamentals": "Check the smallest valid input, zeros, and negative numbers. With exactly one zero, only the answer at that zero can be nonzero; with two or more zeros, every answer is zero. Negative values change the sign according to how many negatives are included.",
      "example": "[0, 2, 3] → [6, 0, 0]\n[0, 0, 3] → [0, 0, 0]\n[-1, 2] → [2, -1]",
      "application": "These cases expose mistakes in initialization, update order, or division-based approaches. The problem's minimum input length is two.",
      "practice": "Predict the answer for [-1, 0, -2] before tracing both passes.",
      "resources": ["python"],
      "related": ["brute-force", "correctness", "combine"],
      "problems": [238, 1480, 724]
    },
    {
      "id": "correctness",
      "title": "Correctness & complexity",
      "level": "Expert",
      "summary": "Explain why the algorithm works and how its cost grows.",
      "fundamentals": "A loop invariant is a statement that remains true at a specific point in each iteration. In the first pass, before processing i, prefix is the product of values strictly left of i. In the reverse pass, before processing i, suffix is the product strictly right of i.",
      "example": "Before index i in the forward pass:\nprefix = nums[0] * ... * nums[i - 1]\nBefore index i in the backward pass:\nsuffix = nums[i + 1] * ... * nums[n - 1]",
      "application": "The output at i becomes prefix × suffix, which includes every value except nums[i]. Two linear passes give O(n) time; the accumulators use O(1) extra space apart from the output.",
      "practice": "Explain why the invariants hold at the start, remain true after each update, and imply the final answer.",
      "resources": ["big-o"],
      "related": ["prefix", "suffix", "space", "edge-cases"],
      "problems": [238, 724]
    }
  ],
  "resources": [
    {"id": "python", "title": "Learn Python - Full Course for Beginners", "creator": "freeCodeCamp.org", "url": "https://www.youtube.com/watch?v=rfscVS0vtbw", "note": "A full course; focus on lists and loops for this roadmap."},
    {"id": "structures", "title": "Data Structures: Crash Course Computer Science #14", "creator": "Crash Course", "url": "https://www.youtube.com/watch?v=DuDz6B4cqVc", "note": "A broad introduction to organizing data, including arrays."},
    {"id": "prefix-video", "title": "Prefix Sums: Answer Any Range Sum Instantly (Animated)", "creator": "YouTube", "url": "https://www.youtube.com/watch?v=tNtRpIjmJWQ", "note": "Uses sums to teach the same running-prefix idea; products use multiplication instead."},
    {"id": "big-o", "title": "Getting Sorted & Big O Notation", "creator": "Computerphile", "url": "https://www.youtube.com/watch?v=kgBjXUE_Nwc", "note": "Introduces growth rates through sorting; relate its scaling discussion to array scans."}
  ],
  "problems": [
    {"id": 238, "title": "Product of Array Except Self", "url": "https://leetcode.com/problems/product-of-array-except-self/"},
    {"id": 1480, "title": "Running Sum of 1d Array", "url": "https://leetcode.com/problems/running-sum-of-1d-array/"},
    {"id": 724, "title": "Find Pivot Index", "url": "https://leetcode.com/problems/find-pivot-index/"}
  ]
};
