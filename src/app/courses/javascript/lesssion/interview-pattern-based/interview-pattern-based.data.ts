import { InterviewPatternExample } from './interview-pattern-based.interface';

export const interviewPatternBasedData: InterviewPatternExample[] = [
  {
    title: 'Triangle of right-aligned stars',
    code: `for (let row = 1; row <= 5; row += 1) {
  let spaces = "";
  let stars = "";

  for (let i = 1; i <= 5 - row; i += 1){
      spaces += " ";
  }
  for (let i = 1; i <= row; i += 1){
      stars += i === 1 ? "*" : " *";
  }

  console.log(spaces + stars);
}`,
    answer: `    *
   * *
  * * *
 * * * *
* * * * *`,
    explanation: 'For row r, the code prints 5 − r spaces followed by r stars. As r increases, the indentation shrinks while the row gets wider, producing a right-aligned triangle.'
  },
  {
    title: 'Growing star triangle',
    code: `for(let i=1; i<=5; i++){
  let pa = "";
  for(let k=1; k<=i; k++){
      pa += " * ";
  }
  console.log(pa);
}`,
    answer: `*
* *
* * *
* * * *
* * * * *`,
    explanation: 'The loop runs once for each row. repeat(row) creates that row’s star count, and trimEnd removes only the extra separator at the line ending.'
  },
  {
    title: 'Shrinking star triangle',
    code: `for(let i=1; i<=5; i++){
  let pa = "";
  for(let k=5; k>=i; k--){
      pa += " * ";
  }
  console.log(pa);
}`,
    answer: `* * * * *
* * * *
* * *
* *
*`,
    explanation: 'The counter starts at 5 and decreases after every line, so the star count falls from five to one. The >= 1 condition includes the final single-star row.'
  },
  {
    title: 'Butterfly pattern',
    code: `const lines = [];

for (let row = 2; row <= 5; row += 1) {
  let wing = "";
  let gap = "";

  for (let i = 1; i <= row; i += 1) wing += i === 1 ? "*" : " *";
  for (let i = 1; i <= 11 - row * 2; i += 1) gap += " ";

  lines.push(wing + gap + wing);
}

for (let row = 4; row >= 2; row -= 1) {
  let wing = "";
  let gap = "";

  for (let i = 1; i <= row; i += 1) wing += i === 1 ? "*" : " *";
  for (let i = 1; i <= 11 - row * 2; i += 1) gap += " ";

  lines.push(wing + gap + wing);
}

console.log(lines.join("\n"));`,
    answer: `* *       * *
* * *     * * *
* * * *   * * * *
* * * * * * * * * *
* * * *   * * * *
* * *     * * *
* *       * *`,
    explanation: 'Each wing repeats the current row count from two through five. The center gap is 11 − 2r spaces, so it narrows by two spaces as the wings grow. The second loop begins at four to mirror the top without repeating the widest row.'
  },
  {
    title: 'Butterfly pattern',
    code: `let n = 5;
function getPatteern(n){
    for (let i = 2; i < n; i++) {
        let patt = "";
        if(i!==1){
            for (let j = n; j > i; j--) {
                patt += " ";
            }
            
        for (let j = 0; j < i; j++) {
                patt += " *";
            }
            
        for (let j = n; j > i; j--) {
                patt += " ";
            }
        
        for (let j = n; j > i; j--) {
                patt += " ";
            }
        
        for (let j = 0; j < i; j++) {
                patt += " *";
            }
        }
        console.log(patt);
    }

for (let i = 0; i < n*2; i++) {
        let patt = "";
    
        for (let j = 0; j < i; j++) {
                patt += " ";
            }
            
        for (let j = n*2; j > i; j--) {
                patt += " *";
            }
        
        console.log(patt);
    }
}

getPatteern(n);`,
    answer: `    * *       * *
   * * *     * * *
  * * * *   * * * *
 * * * * * * * * * *
  * * * * * * * * *
   * * * * * * * *
    * * * * * * *
     * * * * * *
      * * * * *
       * * * *
        * * *
         * *
          *`,
    explanation: 'The first loop prints three mirrored rows with wing widths 2, 3, and 4. The second loop prints 10 through 1 stars while increasing indentation, which creates the long taper shown below the wings.'
  },
  {
    title: 'Diamond pattern',
    code: `let n = 5;
for (let i = 0; i < n; i++) {
       let patt = "";
   
       for (let j = n; j > i; j--) {
               patt += " ";
           }
           
       for (let j = 0; j < i; j++) {
               patt += " *";
           }
       
       console.log(patt);
   }
   
for (let i = 0; i < n; i++) {
       let patt = "";
   
       for (let j = 0; j < i; j++) {
               patt += " ";
           }
           
       for (let j = n; j > i; j--) {
               patt += " *";
           }
       
       console.log(patt);
   }`,
    answer: `    *
   * *
  * * *
 * * * *
* * * * *
 * * * *
  * * *
   * *
    *`,
    explanation: 'The first loop prints rows of 1 to 5 stars, each with one fewer leading space than the row above. The second loop counts back from 4 to 1, mirroring the first half without printing the widest row twice.'
  },
  {
    title: 'Hourglass pattern',
    code: `let n = 5;
for (let i = 0; i < n; i++) {
       let patt = "";
   
       for (let j = 0; j < i; j++) {
               patt += " ";
           }
           
       for (let j = n; j > i; j--) {
               patt += " *";
           }
       
       console.log(patt);
   }
   
   for (let i = 1; i < n+1; i++) {
       let patt = "";
   
       for (let j = n; j > i; j--) {
               patt += " ";
           }
           
       for (let j = 0; j < i; j++) {
               patt += " *";
           }
       
       console.log(patt);
   }`,
    answer: `* * * * *
 * * * *
  * * *
   * *
    *
    *
   * *
  * * *
 * * * *
* * * * *`,
    explanation: 'The first loop decreases from five stars to one while adding one leading space per row. The second loop increases from one back to five. Because both loops include row 1, the narrowest row is printed twice.'
  },
  {
    title: 'Mirrored star wings',
    code: `let n = 5;
for (let i = 0; i < n; i++) {
       let patt = "";
       for (let j = 0; j <= i; j++) {
               patt += "*";
       }
       for (let j = n; j >i; j--) {
               patt += "  ";
       }
       for (let j = 0; j <= i; j++) {
               patt += "*";
       }
       console.log(patt);
   }
   
   
   for (let i = 1; i < n; i++) {
       let patt = "";
       for (let j = n; j-1 >= i; j--) {
               patt += "*";
       }
       for (let j = 0; j<=i; j++) {
               patt += "  ";
       }
       for (let j = n; j-1 >= i; j--) {
               patt += "*";
       }
       console.log(patt);
   }`,
    answer: `*          *
**        **
***      ***
****    ****
*****  *****
****    ****
***      ***
**        **
*          *`,
    explanation: 'Each line has two equal star groups and a middle gap. The wings grow while the gap shrinks, then both measurements reverse for the lower half.'
  },
  {
    title: 'Hollow Square Star Pattern',
    code: `let rows = 5;
// pattern variable carries the final pattern in string format
let pattern = "";
// outer loop runs for 'rows' no. of times
for (let n = 1; n <= rows; n++) {
   for (let num = 1; num <= 5; num++) {
      // print star only if it is the boundary location
      if (n == 1 || n == rows) pattern += "*";
      else {
         if (num == 1 || num == 5) {
            pattern += "*";
         } else {
            pattern += " ";
         }
      }
   }
   pattern += "\n";
}
console.log(pattern);`,
    answer: `* * * * *
*       *
*       *
*       *
* * * * *`,
    explanation: 'The outer loop visits each row and the inner loop visits each column. The condition marks the four edges of the square; those positions receive stars, while all interior cells receive spaces.'
  },

{
   title: 'Hollow Right-Angled Triangle',
   code: `let num = 5;
let pattern = "";

if (num > 1) {
    for (let i = 1; i <= num; i++) {
        for (let j = 1; j <= i; j++) {
            if (j == 1 || j == i || i == num) {
                pattern += "* ";
            }
            else {
                pattern += "  ";
            }
        }
        pattern += "\\n";
    }
    console.log(pattern);
}
else {
    pattern = "Number must be greater than 1 to print star pattern.";
}`,
   answer: `*
* *
*   *
*     *
* * * * *`,
   explanation: 'The outer loop controls the rows, and the inner loop prints stars. The condition (j == 1 || j == i || i == num) prints stars only on the left boundary, diagonal boundary, and bottom row, creating a hollow right-angled triangle.'
},

{
   title: 'Hollow Diamond Star Pattern',
   code: `let n = parseInt(prompt("Enter rows for Hollow Diamond Pattern: "));

// Upper half
for(let i = 1; i <= n; i++) {
    let row = "";
    row += "  ".repeat(n - i);

    for(let j = 1; j <= 2 * i - 1; j++) {
        if(j === 1 || j === 2 * i - 1) {
            row += "* ";
        } else {
            row += "  ";
        }
    }
    console.log(row);
}

// Lower half
for(let i = n - 1; i >= 1; i--) {
    let row = "";
    row += "  ".repeat(n - i);

    for(let j = 1; j <= 2 * i - 1; j++) {
        if(j === 1 || j === 2 * i - 1) {
            row += "* ";
        } else {
            row += "  ";
        }
    }
    console.log(row);
}`,
   answer: `        *
      *   *
    *       *
  *           *
*               *
  *           *
    *       *
      *   *
        *`,
   explanation: 'The pattern is divided into upper and lower halves. The outer loops control the rows, repeat() adds spaces for center alignment, and the inner loop prints stars only at the first and last positions to create a hollow diamond.'
}
,
{
   title: 'Plus Sign Star Pattern',
   code: `let n = parseInt(prompt("Enter odd size for Plus Star Pattern (e.g. 5, 7):"));
let mid = Math.floor(n / 2) + 1;

for(let i = 1; i <= n; i++) {
    let row = "";
    for(let j = 1; j <= n; j++) {
        if(i === mid || j === mid) {
            row += "* ";
        } else {
            row += "  ";
        }
    }
    console.log(row);
}`,
   answer: `    *
    *
* * * * *
    *
    *`,
   explanation: 'The outer loop controls rows, and the inner loop controls columns. The mid variable identifies the center row and column. The condition (i === mid || j === mid) prints stars in the middle row or middle column, forming a plus sign.'
}
,

{
   title: 'X-Shaped Cross Star Pattern',
   code: `let n = parseInt(prompt("Enter size for Cross Star Pattern: "));

for(let i = 1; i <= n; i++) {
    let row = "";
    for(let j = 1; j <= n; j++) {
        if(i === j || j === (n - i + 1)) {
            row += "* ";
        } else {
            row += "  ";
        }
    }
    console.log(row);
}`,
   answer: `*       *
  *   *
    *
  *   *
*       *`,
   explanation: 'The outer loop controls rows, and the inner loop controls columns. The condition (i === j || j === (n - i + 1)) prints stars on both diagonals, creating an X-shaped pattern.'
}
,
{
   title: 'Hollow Butterfly Star Pattern',
   code: `let n = parseInt(prompt("Enter rows for Hollow Butterfly Pattern: "));
// Upper Half
for(let i = 1; i <= n; i++) {
    let row = "";
    for(let j = 1; j <= i; j++) {
        row += (j === 1 || j === i) ? "* " : "  ";
    }
    row += "  ".repeat((n - i) * 2);
    for(let j = 1; j <= i; j++) {
        row += (j === 1 || j === i) ? "* " : "  ";
    }
    console.log(row);
}
// Lower Half
for(let i = n; i >= 1; i--) {
    let row = "";
    for(let j = 1; j <= i; j++) {
        row += (j === 1 || j === i) ? "* " : "  ";
    }
    row += "  ".repeat((n - i) * 2);
    for(let j = 1; j <= i; j++) {
        row += (j === 1 || j === i) ? "* " : "  ";
    }
    console.log(row);
}`,
   answer: `*                 *
* *             * *
*   *         *   *
*     *     *     *
*       * *       *
*       * *       *
*     *     *     *
*   *         *   *
* *             * *
*                 *`,
   explanation: 'The pattern consists of upper and lower halves. Two inner loops print the left and right wings, while the repeat() method creates the center gap. The condition (j === 1 || j === i) prints stars only at the boundaries, creating hollow butterfly wings.'
}
,
  {
    title: 'Diamond Star Pattern',
    code: `let n = 3;
// Upper half
for (let i = 1; i <= n; i++) {
  let row = '';
  for (let j = 1; j <= n - i; j++) row += ' ';
  for (let j = 1; j <= 2 * i - 1; j++) row += '*';
  console.log(row);
}
// Lower half
for (let i = n - 1; i >= 1; i--) {
  let row = '';
  for (let j = 1; j <= n - i; j++) row += ' ';
  for (let j = 1; j <= 2 * i - 1; j++) row += '*';
  console.log(row);
}`,
    answer: `  *  
 *** 
***** 
 *** 
  *  `,
    explanation: "For row r, this code prints 3 - (r - 1) leading spaces, then 2r - 1 stars. The second loop counts back from row 2, so the widest row is not repeated."
  },
  {
    title: 'Repeat the row number',
    code: `for(let i=1; i<=4; i++){
  let pa = "";
  for(let j=1; j<=i; j++){
      pa += i+" "; 
  }
  console.log(pa.trimEnd());
}`,
    answer: `1
2 2
3 3 3
4 4 4 4`,
    explanation: 'The outer loop chooses the current row. Its number also determines how many copies appear on that row, so both the value and the width grow together.'
  },
  {
    title: 'Repeat the row number',
    code: `for(let i=1; i<=4; i++){
  let pa = "";
  for(let j=3; j>=i; j--){
      pa += " ";
  }
  for(let k=1; k<=i; k++){
      pa += i+" ";
  }
  console.log(pa.trimEnd());
}`,
    answer: `   1
  2 2
 3 3 3
4 4 4 4`,
    explanation: "The outer loop chooses the row value. The first inner loop prints 3 - (row - 1) leading spaces, and the second repeats that row value row times; these two counts create the right alignment."
  },
  {
    title: 'Count from one on each row',
    code: `for(let i=1; i<=4; i++){
  let pa = "";
  for(let j=1; j<=i; j++){
      pa += j+" "; 
  }
  console.log(pa.trimEnd());
}`,
    answer: `1
1 2
1 2 3
1 2 3 4`,
    explanation: 'The inner counter starts over at 1 each time the outer loop advances. Its stopping value is the row number, which creates a growing prefix.'
  },
  {
    title: 'Count from one on each row',
    code: `for(let i=1; i<=4; i++){
  let pa = "";
  for(let j=3; j>=i; j--){
      pa += " ";
  }
  for(let k=1; k<=i; k++){
      pa += k+" ";
  }
  console.log(pa.trimEnd());
}`,
    answer: `   1
  1 2
 1 2 3
1 2 3 4`,
    explanation: "The first inner loop adds 3 - (row - 1) leading spaces. The next loop appends values from 1 through the row number, so the triangle grows while staying right-aligned."
  },
  {
    title: 'Floyd’s triangle',
    code: `let counter = 1;
for(let i=1; i<=4; i++){
    let pa= "";
    for(let j=1; j<=i; j++){
        pa += counter+" ";
        counter++;
    }
    console.log(pa.trimEnd());
}`,
    answer: `1
2 3
4 5 6
7 8 9 10`,
    explanation: 'The row length increases, while value is declared outside both loops. That placement lets the sequence continue instead of restarting on each line.'
  },
  {
    title: 'Right-aligned Floyd’s triangle',
    code: `let couter = 1;
for(let i=1; i<=4; i++){
    let pa = "";
    for(let j=3; j>=i; j--){
        pa += " ";
    }
    for(let k=1; k<=i; k++){
        pa += couter+" ";
        couter++;
    }
    console.log(pa.trimEnd());
}`,
    answer: `   1
  2 3
 4 5 6
7 8 9 10`,
    explanation: 'This combines a persistent counter with row-based indentation. The counter continues across rows; only the space count is recalculated for each row.'
  },
  {
   title: 'Centered Number Pyramid',
   code: `let rows = 5;
let pattern = "";

for (let n = 1; n <= rows; n++) {
   for (let space = 1; space <= rows - n; space++) {
      pattern += " ";
   }
   for (let num = 1; num <= 2 * n - 1; num++) {
      pattern += num;
   }
   pattern += "\\n";
}
console.log(pattern);`,
   answer: `    1
   123
  12345
 1234567
123456789`,
   explanation: 'The outer loop controls the rows. The first inner loop adds spaces to center-align the pyramid, while the second inner loop prints numbers from 1 to 2*n-1 in each row.'
},
  {
    title: 'Descending number rows',
    code: `let n = 5;
for(let i = 0; i<n; i++){
 let patern = "";
 for(let j=1;j<=(n-i);j++){
     patern += j;
 }
 console.log(patern); 
}`,
    answer: `12345
1234
123
12
1`,
    explanation: 'The outer loop reduces the line length from five to one. The inner loop begins at one every time, so each line is a prefix of the previous line.'
  },
  {
    title: 'Centered odd-number rows',
    code: `let n = 5;
function getPattern(n){
   for(let i = 0; i<=n; i++){
   if(i%2!==0){
       let patern = "";
       for(let k=n - 1; k>=i; k--){
         patern += " ";
       }
       for(let j=1;j<=i;j++){
       patern += j+" ";
       }
       console.log(patern); 
   }
 }
};
getPattern(n);`,
    answer: `    1
  1 2 3
1 2 3 4 5`,
    explanation: "Only odd row values 1, 3, and 5 are used. For each, the first loop prints 5 - row spaces and the second prints values from 1 through row, producing the three centered rows."
  },
  {
    title: `Pascal's Triangle Pattern`,
    code: `function pascalTriangle(n) {
  for (let i = 0; i < n; i++) {
    let row = '';
    let c = 1;
    for (let j = 0; j <= i; j++) {
      row += c + ' ';
      c = Math.floor((c * (i - j)) / (j + 1));
    }
    console.log(row);
  }
}
pascalTriangle(5);`,
    answer: `1 
1 1 
1 2 1 
1 3 3 1 
1 4 6 4 1`,
    explanation: 'Each row begins with coefficient 1. The update formula derives the next binomial coefficient from the current one, producing Pascal rows: 1; 1 1; 1 2 1; and so on.'
  },
  {
    title: 'Fibonacci values up to a maximum',
    code: `let n = 5;
function getFibonacciSq(n){
    if(n>=0){
    let arr = [0,1];
    for(let i = 2; i<=n; i++){
        let next = arr[i-1] + arr[i-2];
         if(n<next){
            break;
        }
        arr.push(next);
     }
     return n>0?arr:[0];
    }
}

let series = getFibonacciSq(n);
console.log(series);`,
    answer: '[0, 1, 1, 2, 3, 5]',
    explanation: 'Each term is the sum of the previous two. The loop checks the next term before adding it, so the returned sequence never exceeds the limit.'
  },
  {
    title: 'Powers of two up to ten',
    code: `let n = 10;
function getPowersofSq(n){
    if(n>=1){
    let arr = [];
    for(let i = 0; i<=n; i++){
        let next = 2**i;
         if(n<next){
            break;
        }
        arr.push(next);
     }
     return arr;
    }
}

let series = getPowersofSq(n);
console.log(series);`,
    answer: '[1, 2, 4, 8]',
    explanation: 'Multiplying the current value by two creates the next power. Sixteen is greater than ten, so the loop ends after eight.'
  },
  {
    title: 'Triangular numbers up to 55',
    code: `let n = 55;
function getTriangular(n){
    if(n>=1){
    let arr = [];
    for(let i = 1; i<=n; i++){
        let next = (i*(i+1))/2;
         if(n<next){
            break;
        }
        arr.push(next);
     }
     return arr;
    }
}

let series = getTriangular(n);
console.log(series);`,
    answer: '[1, 3, 6, 10, 15, 21, 28, 36, 45, 55]',
    explanation: 'A triangular number is a running sum. The condition tests the proposed next total before adding it, preventing values above 55.'
  },
  {
    title: 'Prime numbers through 30',
    code: `function checkPrime(num) {
  if (num < 2) return false;
  for (let i = 2; i * i <= num; i += 1) { if (num % i === 0) return false; }
  return true;
}

function getPrime(num){
  let primeList = [];
  if(num>1){
  for(let i=0; i<=num; i++){
      if(checkPrime(i)){
          primeList.push(i);
      } 
    }   
  }
  return primeList;
}

let series = getPrime(30);
console.log(series);`,
    answer: '[2, 3, 5, 7, 11, 13, 17, 19, 23, 29]',
    explanation: "The outer loop tests every integer from zero through 30. checkPrime rejects values below two and tries divisors while divisor squared is no greater than the candidate; this is sufficient because a larger factor would pair with a smaller one."
  },
  {
    title: 'Square numbers through 100',
    code: `let n = 100;
function getSquare(n){
    if(n>=1){
    let arr = [];
    for(let i = 1; i<=n; i++){
        let next = i*i;
         if(n<next){
            break;
        }
        arr.push(next);
     }
     return arr;
    }
}

let series = getSquare(n);
console.log(series);`,
    answer: '[1, 4, 9, 16, 25, 36, 49, 64, 81, 100]',
    explanation: 'The loop variable is the square root candidate. It stops when the next square would exceed the upper bound.'
  },
  {
    title: 'Reverse a string',
    code: `function reverseString(str) {
  let reversedStr = '';
  for (let i = str.length-1; i >= 0; i--) {
      reversedStr += str[i];
  }
  return reversedStr;
}

console.log(reverseString("Praveen")); `,
    answer: 'neevarP',
    explanation: 'The final character is at str.length - 1. The loop decrements its index until zero, appending each character to reversedStr. The function then returns the assembled string.'
  },
  {
    title: 'Palindrome number',
    code: `function PalindromeNum(num) {
  let numvalue = String(num);
  let reversedNum = '';
  for (let i = numvalue.length-1; i >= 0; i--) {
      reversedNum += numvalue[i];
  }
  if(numvalue===reversedNum){
      return +reversedNum;
  }else{
      return "Number is not Palindrome";
  }
}

console.log(PalindromeNum(123444321));
console.log(PalindromeNum(1234443210));`,
    answer: '123444321\nNumber is not Palindrome',
    explanation: 'The function converts each number to a string, builds its reverse, and compares the two strings. The first input is symmetric and returns the numeric value 123444321; the second is not symmetric and returns the message shown above.'
  },
  {
    title: 'Armstrong Numbers: Check if a number is Armstrong (e.g., 153 = 1^3 + 5^3 + 3^3)',
    code: `function isArmstrong(num) {
  let original = num;
  let sum = 0;
  let digits = num.toString().length;
  while (num > 0) {
    let digit = num % 10;
    sum += Math.pow(digit, digits);
    num = Math.floor(num / 10);
  }
  return sum === original;
}

console.log(isArmstrong(153)); // true
console.log(isArmstrong(123)); // false`,
    answer: 'true\nfalse',
    explanation: 'For 153, digits is 3, so the loop computes 3^3 + 5^3 + 1^3 = 153 and returns true. For 123, the digit cubes total 36 rather than 123, so it returns false. The original value is saved because num is reduced one digit at a time.'
  },
  {
    title: 'Factorial Pattern: Print factorials up to n',
    code: `function factorial(n) {
  let fact = 1;
  for (let i = 1; i <= n; i++) {
    fact *= i;
    console.log(i + '! = ' + fact);
  }
}
factorial(5);`,
    answer: `1! = 1
2! = 2
3! = 6
4! = 24
5! = 120`,
    explanation: 'fact starts at 1 and is multiplied by each i from 1 to 5. After each multiplication, the current factorial is logged: 1, 2, 6, 24, then 120.'
  }
];
