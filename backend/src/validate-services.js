import { USER_DETAILS } from './constants.js';
import { HTTPError } from './errors.js';

// TODO: move validation to schemas eventually so you can just call the validation from the schema
// TODO: create hasStrongPassword validation (low priority)

/**
 * @function isValidEmail
 * @description Validates an email using regex
 * @param {String} email - An email
 * @returns {boolean} True if the email passes the regex check
 */

export function isValidEmail(email) {
    const isEmail = (string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(string);
    return isEmail(email);
}

/**
 * @function isValidPassword
 * @description Validates a password
 * @param {String} password - A password
 * @returns {boolean} True if the password passes the length cheSk
 */

function isValidPassword(password) {
    const minLength = USER_DETAILS.fieldConstraints.minPasswordLength;
    const maxLength = USER_DETAILS.fieldConstraints.maxPasswordLength;
    if (password.length >= minLength && password.length <= maxLength) {
        return true;
    }
    throw new HTTPError("Password must be between 8 and 32 characters", 422);
}

/**
 * @function isValidStudentId
 * @description Validates a studentId using regex
 * @param {String} studentId - A studentId
 * @returns {boolean} True if the studentId passes the regex check
 */

function isValidStudentId(studentId) {
    const length = USER_DETAILS.fieldConstraints.lengthStudentId;
    // this regex verifies the studentId consists of exactly 9 digits
    const regex = new RegExp(`^\\d{${length}}$`);
    if (!regex.test(studentId)) {
        throw new HTTPError(`Student ID must be exactly ${length} digits`, 422);
    }
    return regex.test(studentId);
}

/**
 * @function isValidName
 * @description Validates a name
 * @param {String} name 
 * @returns {boolean} True if the name passes the regex check
 */

function isValidName(name) {
    // \p{L} is any letter in any language, \p{M} is an accent stored separately from its letter
    const isName = (string) => /^\p{L}[\p{L}\p{M}\s'’.-]*$/u.test(string);
    if (!isName(name)) {
        throw new HTTPError("Names must start with a letter and only contain letters, spaces, hyphens, periods, or apostrophes", 422);
    }
    return true;
}

/**
 * @function isValidText
 * @description Validates short free text such as a company, job title, or location
 * @param {String} text
 * @returns {boolean} True if the text has at least one letter or number and is not too long
 */

function isValidText(text) {
    const maxLength = USER_DETAILS.fieldConstraints.maxTextLength;
    if (typeof text !== "string" || text.length > maxLength || !/[\p{L}\p{N}]/u.test(text)) {
        throw new HTTPError(`Company, job title, and location must contain a letter or number and be at most ${maxLength} characters`, 422);
    }
    return true;
}

/**
 * @function isValidOptional
 * @description Checks if an option is provided, if it is, it validates its format using the provided test function
 * @param {String} option - a parameter to validate
 * @param {function} testFunc - the function to test the option
 * @returns {boolean} True if option is not provided or option passes format check 
 */

function isValidOptional(option, testFunc) {
    return option === null || testFunc(option);
} 

function isValidUser(email, password, firstName, lastName) {
    return (isValidEmail(email) && isValidPassword(password) && isValidName(firstName) && isValidName(lastName));
}

/**
 * @function isValidStudent
 * @description Checks if required student fields follow the valid format
 * @param {Object} studentData - contains all of the student registration fields
 * @param {String} studentData.email
 * @param {String} studentData.password
 * @param {String} studentData.studentId
 * @param {String} studentData.firstName
 * @param {String} studentData.lastName
 * @returns {boolean} True if all parameters are valid
 */

export function isValidStudent({email, password, studentId, firstName, lastName}) {
    if (!isValidUser(email, password, firstName, lastName)) { return false; }
    return isValidStudentId(studentId);
}

/**
 * @function isValidCoordinator
 * @description Ensures mandatory fields are present and fields have the valid format
 * @param {Object} coordinatorData - contains all the coordinator registration fields
 * @param {String} coordinatorData.email
 * @param {String} coordinatorData.password
 * @param {String} [coordinatorData.name] - optional
 * @returns {boolean} True if all parameters are valid
 */

export function isValidCoordinator({email, password, firstName, lastName}) {
    return isValidUser(email, password, firstName, lastName);
}

/**
 * @function isValidSupervisor
 * @description Ensures mandatory fields are present and fields have the valid format
 * @param {Object} supervisorData - contains all of the supervisor registration fields
 * @param {String} supervisorData.email
 * @param {String} supervisorData.password
 * @param {String} supervisorData.company
 * @param {String} [supervisorData.location] - optional
 * @param {String} [supervisorData.jobTitle] - optional
 * @param {String} [supervisorData.name] - optional
 * @returns {boolean} True if all parameters are valid
 */

export function isValidSupervisor({email, password, company, location, jobTitle, firstName, lastName}) {
    if (!isValidUser(email, password, firstName, lastName) || !isValidText(company)) { return false; }

    // ensures all optionals are valid
    const hasValidOptionals = [
        isValidOptional(location, isValidText),
        isValidOptional(jobTitle, isValidText)
    ].every(optional => optional);

    return hasValidOptionals;
}

/**
 * @function isValidLoginAttempt
 * @description Validates login fields
 * @param {String} email - Login email
 * @param {String} password - Login password
 * @returns {boolean} True if all parameters are valid
 */

export function isValidLogin(email, password) {
    return isValidEmail(email) && isValidPassword(password);
}

/**
 * @function hasValidReason
 * @description Validates reason to apply (150 words max)
 * @param {String} reason - the reason to apply
 * @returns {boolean} True if the reason is valid
 */

export function hasValidReason(reason) {
    return reason && reason.trim().split(/\s+/).length <= 150;
}

export function idInUsers(id, users) {
    return users.some(user => user.id === id);
}