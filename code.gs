/**
 * Moves emails older than 6 months (180 days) to the trash and sends a notification email.
 * This script is designed for GDPR compliance to remove old data.
 */
function cleanOldEmails() {
  // --- Configuration ---
  // Set the age of emails to be moved to trash.
  // 180 days is approximately 6 months.
  const DAYS_TO_KEEP = 180;
  // ---------------------

  // Calculate the cutoff date
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - DAYS_TO_KEEP);
  
  // Format the date for the Gmail search query (YYYY/MM/DD)
  const searchDate = cutoffDate.getFullYear() + '/' + (cutoffDate.getMonth() + 1) + '/' + cutoffDate.getDate();
  
  // Create the search query to find all emails (sent or received) before the cutoff date
  const query = 'before:' + searchDate;
  
  Logger.log('Starting cleanup... Searching for emails older than ' + searchDate);

  let threads;
  let page = 0;
  let totalThreadsMoved = 0; // To count the total number of threads moved
  const threadsPerPage = 100; // Process 100 threads at a time

  do {
    // Get a page of threads that match the query
    threads = GmailApp.search(query, page * threadsPerPage, threadsPerPage);
    
    if (threads.length > 0) {
      const batchCount = threads.length;
      Logger.log('Found ' + batchCount + ' threads to move to trash in this batch.');
      
      // Move the found threads to the trash
      GmailApp.moveThreadsToTrash(threads);
      totalThreadsMoved += batchCount; // Add to the total count
      
      // Brief pause to ensure the operation completes and to avoid exceeding Google's rate limits
      Utilities.sleep(1000); 
    }
    
    page++;
    
  } while (threads.length === threadsPerPage); // Continue if the last batch was full

  Logger.log('Cleanup process complete. Total threads moved: ' + totalThreadsMoved);
  
  // --- Send Notification Email ---
  const recipient = Session.getActiveUser().getEmail();
  let subject = '';
  let body = '';
  
  if (totalThreadsMoved > 0) {
    subject = 'Gmail GDPR Cleanup Report: ' + totalThreadsMoved + ' Email Threads Moved to Trash';
    body = 'The automated Gmail cleanup script has successfully run.\n\n' +
           'A total of ' + totalThreadsMoved + ' email threads older than ' + DAYS_TO_KEEP + ' days were moved to the trash.\n\n' +
           'No further action is required.';
  } else {
    subject = 'Gmail GDPR Cleanup Report: No Old Emails Found';
    body = 'The automated Gmail cleanup script has successfully run.\n\n' +
           'No email threads older than ' + DAYS_TO_KEEP + ' days were found to be moved to the trash.\n\n' +
           'No further action is required.';
  }
  
  GmailApp.sendEmail(recipient, subject, body);
  Logger.log('Notification email sent to ' + recipient);
}
