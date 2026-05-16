# Firestore Security Specification - DAS Search Engine

## 1. Data Invariants
- **Users**: A user document must be owned by the authenticated user. Email and UID are required.
- **Search History**: Each history entry must belong to a specific user. The query must be a string. Timestamps must be server-generated.
- **Trending Searches**: Queries are global. Counts can only be incremented by 1.

## 2. The "Dirty Dozen" Payloads (Red Team Test Cases)

1. **Identity Spoofing (Users)**: Try to create a user profile for a different UID.
2. **Identity Spoofing (History)**: Try to log search history for another user.
3. **Identity Spoofing (Trending)**: Try to submit a trending search as an anonymous user (if restricted).
4. **Email Spoofing**: Create a profile with an administrator email but `email_verified: false`.
5. **State Shortcutting**: Try to update a history item's userId.
6. **Resource Poisoning (History)**: Submit a 2MB string as a search query.
7. **Resource Poisoning (IDs)**: Use a 2KB junk string as a document ID for history.
8. **PII Blanket Leak**: Attempt to list all user profiles as a regular user.
9. **Query Trust Failure**: Try to query another user's history without a `where` filter.
10. **Admin Privilege Escalation**: Try to update a field only admins should touch (if any).
11. **Negative Increment**: Try to decrement a trending search count.
12. **Bulk Increment**: Try to jump a trending search count by 100 in one update.

## 3. Implementation Plan
- Use `isValidUser`, `isValidHistory`, `isValidTrending` helper functions.
- Enforce `request.auth.uid` matching for all personal data.
- Enforce `request.time` for all timestamps.
- Use `affectedKeys().hasOnly()` for trending updates to restrict to `count` and `lastUpdated`.
