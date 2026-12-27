/* function to format date - Kudos to Vaibhav Vishal, 
 * https://stackoverflow.com/questions/67575387/react-js-convert-date-from-yyyy-mm-dd-to-dd-mm-yyyy */

export const formatDate = ( dateStr, useTime = false, timeText = 'Uhr', separator = '.', split = ' ' ) => {
    
    const [date, time] = dateStr.split( split );
    const [year, month, day] = date.split('-');
    
    let newDate = day + separator + month + separator + year + ( useTime === true ? ', ' + time + ' ' + timeText : '' );
    
    return newDate;
};
