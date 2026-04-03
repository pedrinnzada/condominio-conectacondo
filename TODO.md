# Fix Supabase Realtime Socket Error (Black Screen After Morador Login)

## Status: 🚀 In Progress

### Steps:
- ✅ **Step 1**: Update `frontend-morador/src/hooks/useSocket.js` - Fix subscribe order, add channel ref/status checks, error handling
- ✅ **Step 2**: Update `frontend-morador/src/components/Layout.jsx` - Memoize callbacks with useCallback, add socket error handling
- 🔄 **Step 3**: Test login flow - Frontend server running at localhost:5174. Test login, check console for channel SUBSCRIBED, no errors/black screen
- [ ] **Step 4**: Clean up TODO.md and complete task

**Root cause**: Duplicate postgres_changes listeners on already-subscribed Supabase channel due to re-renders.

**Expected result**: Smooth login → dashboard, realtime notifications work.
