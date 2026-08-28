Help me to create a Package Locker Management system that allows delivery agents to store packages and customers to retrieve them. I can choose how the system is exposed (e.g: REST APIs, CLI, simple UI, or other interface).

# How it works:
1. Each locker station contains lockers of different sizes, allowing packages of different dimensions to be stored securely.
2. When a package is placed in a locker, the system generates a pickup code that is shared with the customer who can later use it to retrieve their package.
3. Locker system must efficiently manage locker availability, package assignments, and package retrieval.

# System overview:
1. The system manages
- Lockers of different sizes
- Packages being delivered
- Customers receiving packages
- Pickup codes used for package retrieval
2. When a delivery agent stores a package
- The system finds a suitable and available locker.
- Package is assigned to that locker
- A pickup code is generated. (The pickup code is assumed to be sent to the customer through an external notification system; e.g. SMS/Email)
3. When the customer arrives to retrieve the package
- The customer provides the locker ID and pickup code
- The system validates the request.
- The locker opens and the package is retrieved

# Locker sizes
1. Lockers come in different sizes
- Small
- Medium
- Large
2. Packages have sizes and they must be placed in a locker that can hold it
3. The system should always assign package to smallest available locker that can accomodate it

# Basic rules
- A locker can store only one package at a time
- Once a package is retrieved, the locker becomes available again
- Each stored package must have a unique pickup code
- A pickup code is associated with a specific package and locker
- The system should be designed so it can be extended easily in the future

# Roles
1. Delivery Agent
- interact with the system to store packages in lockers for customers by generating pickup codes
2. Customer
- interact with the system to retrieve their packages

# Level 1: Implement the basic locker allocation system
Requirements
- System should support creating lockers of different sizes
- System should allow viewing the list of lockers along with their current availability status
- Delivery agents should be able to store packages for customers in the locker system
- When storing a package, the system shoud:
1. Find an available locker that can accomodate the package size
2. Prefer assigning the smallest available locker that fits the package
3. If no suitable locker is available for the given package size, the system should return a message indicating that the package cannot be stored
4. When a package is successfully stored, the system should generate a pickup code and provide the locker identifier where the package was stored
5. The pickup code is assumed to be sent to the customer through an external notification system (such as SMS or email), which is outside the scope of this challenge

# Level 2: Extend the system to allow customers to retrieve their packages
Requirements
- Customers should be able to retrieve packages by providing the locker identifier and the pickup code they received
- When a valid pickup request is made:
  1. The corresponding locker should open
  2. The package should be removed from the locker
  3. The locker should become available again for future deliveries
- The system should handle invalid scenarios properly

# Level 3: Extend the system to support storage charges for packages that remain in lockers for extended periods
** Packages are expected to be picked up within a reasonable time. If a package remains in the locker beyond a certain duration, additional storage charges may apply
Requirements
- When a package is stored, the system should record the time or day when the package was placed in the locker.
- The system should calculate storage charges based on how long the package stays in the locker.
  - For example, the storage fee may follow a tiered pricing rule such as charging X units/day for the first 5 days, 2X units/day for next 5 days, and 3X units/day for any additional days where X is a fixed value.
  - Here the day is 24 hours from the time the package kept in the locker
- When a customer retrieves the package, the system should calculate the total storage charge based on the duration the package remained in the locker, and return this amount along with the pickup confirmation.
- After retrieval, the locker should become available again for storing future packages

# Level 4: Handling concurrent requests (Optional)
** Extend the system to correctly handle situations where multiple delivery agents try to store packages at the same time.
** In a real locker systems, several delivery agents may arrive at the same time and try to store packages. Since the number of lockers is limited, the system must ensure that lockers are assigned correctly without conflicts.
Requirements
- The system should support cases where multiple storage requests happen at the same time
- When this happens, the system must ensure that:
  1. A locker is given to only one package at a time
  2. Two different requests should never receive the same locker
  3. Locker availability should always remain correct and up to date.
- If there are more requests than available lockers, only the available lockers should be assigned. The remaining requests should receive a message saying that no suitable locker is available
- The system should continue to behave correctly even when many requests are made at the same time.