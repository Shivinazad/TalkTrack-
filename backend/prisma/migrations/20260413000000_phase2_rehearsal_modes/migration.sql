-- Add selected conversation mode to sessions
ALTER TABLE "Session" ADD COLUMN "selectedModeId" TEXT;
