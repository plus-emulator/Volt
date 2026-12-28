# Solid stays after the comparison with React

Accepted on 28 December 2026.

We built the inventory window twice, with 5,000 pieces of furniture in 2,000 stacks. Both versions share the styles, the stacking and the search. The React version uses React 19.3 and its compiler. The numbers are the range of two runs in headless Chrome.

| Measure                                             | Solid 2.0     | React 19.3    |
| --------------------------------------------------- | ------------- | ------------- |
| JavaScript of the window with its framework, Brotli | 15.7 KB       | 60.7 KB       |
| Main-thread time per search keystroke               | 1.8 ms        | 3.8 to 4.2 ms |
| Main-thread time to open and close                  | 8.2 to 8.4 ms | 9.4 to 9.6 ms |
| Main-thread time per scroll step                    | 2.5 to 2.8 ms | 2.9 to 3.2 ms |
| Main-thread time per selection                      | 1.5 ms        | 1.4 to 1.7 ms |
| Memory of the open window                           | 1.0 MB        | 1.1 MB        |

Solid wins on size and on search. Selecting is a tie. The other differences are small.
